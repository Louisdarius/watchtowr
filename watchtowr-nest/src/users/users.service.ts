import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CustomPrismaService } from 'nestjs-prisma';
import { PubSub } from 'graphql-subscriptions';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { UserStatusEnum } from './enums/user.enum';
import { PrismaClient as PrismaPostgresClient } from '@watchtowr/postgres-client';
import { InvalidCredentialsException } from '../exceptions/invalid-credentials.exception';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { RedisTTL } from '../redis/redis.ttl';
import { RecordNotFoundException } from '../exceptions/record-not-found.exception';
import { User } from './entities/user.entity';
import { UpdateMyProfileInput } from './dto/update-my-profile.input';
import { MailerService } from '../mailer/mailer.service';
import emailOutputs from '../mailer/emailOutputs';
import { TasksService } from '../tasks/tasks.service';
import {
  USER_CREATED,
  USER_DELETED,
  USER_NOT_FOUND,
  USER_UPDATED,
} from '../utils/constants';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  private pubSub = new PubSub();

  constructor(
    @Inject('PrismaServicePostgres')
    private prismaPostgres: CustomPrismaService<PrismaPostgresClient>,
    private readonly bcryptService: BcryptService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
    private readonly mailerService: MailerService,
    private readonly tasksService: TasksService,
    private jwtService: JwtService,
  ) {}

  async create(createUserInput: CreateUserInput) {
    const passwordHash = this.bcryptService.hashPassword(
      createUserInput.password,
    );

    const user = await this.prismaPostgres.client.users.create({
      data: { ...createUserInput, password: passwordHash },
    });

    await this.sendRegistrationEmail(user as User, createUserInput.password);
    await this.clearUsersCache();
    this.pubSub.publish(USER_CREATED, { userCreated: user });

    const tokens = await this.generateTokens({ email: user.email });

    return { user, ...tokens };
  }

  async findAll() {
    const cachedUsers = await this.getCachedUsers();
    if (cachedUsers && cachedUsers.length > 0) {
      return cachedUsers;
    }
    return await this.cacheAndReturnUsers();
  }

  async findOne(id: number) {
    const cacheUser = await this.getCachedUser(id);
    if (cacheUser) return cacheUser;
    return await this.cacheAndReturnUser(id);
  }

  async me(currentUser: User) {
    return await this.findOne(currentUser.id);
  }

  async findOneByEmail(email: string) {
    const cacheUser = await this.getCachedUserByEmail(email);
    if (cacheUser) return cacheUser;
    return await this.cacheAndReturnUserByEmail(email);
  }

  async update(id: number, updateUserInput: UpdateUserInput) {
    delete updateUserInput.password;
    return this.updateUser(id, updateUserInput);
  }

  async updateMyProfile(
    id: number,
    updateMyProfileInput: UpdateMyProfileInput,
  ) {
    delete updateMyProfileInput.password;
    delete updateMyProfileInput.role;
    return this.updateUser(id, updateMyProfileInput);
  }

  async remove(id: number) {
    return this.deleteUser(id);
  }

  async removeMyProfile(id: number) {
    return this.deleteUser(id);
  }

  /**
   * Private Methods (Encapsulation & Reusability)
   **/

  private async sendRegistrationEmail(
    user: User,
    password: string,
  ): Promise<void> {
    const output = emailOutputs.registrationEmailOutput({ ...user, password });
    await this.mailerService.autoEmail(user.email, 'User Registration', output);
  }

  private async getCachedUsers() {
    const cacheValue = (await this.redisService.getCacheKey(
      this.configService.get('usersRedisKey') as string,
    )) as User[];

    if (!cacheValue) return null;

    return cacheValue.map((user) => ({
      ...user,
      created_at: user.created_at ? new Date(user.created_at) : null,
      updated_at: user.updated_at ? new Date(user.updated_at) : null,
    }));
  }

  private async getCachedUser(id: number) {
    const cacheValue = (await this.redisService.getCacheKey(
      `${this.configService.get('usersRedisKey')}:${id}`,
    )) as User;

    if (!cacheValue) return null;

    return {
      ...cacheValue,
      created_at: cacheValue.created_at
        ? new Date(cacheValue.created_at)
        : null,
      updated_at: cacheValue.updated_at
        ? new Date(cacheValue.updated_at)
        : null,
    };
  }

  private async getCachedUserByEmail(email: string) {
    const cacheValue = (await this.redisService.getCacheKey(
      `${this.configService.get('usersRedisKey')}:${email}`,
    )) as User;

    if (!cacheValue) return null;

    return {
      ...cacheValue,
      created_at: cacheValue.created_at
        ? new Date(cacheValue.created_at)
        : null,
      updated_at: cacheValue.updated_at
        ? new Date(cacheValue.updated_at)
        : null,
    };
  }

  private async cacheAndReturnUser(id: number) {
    const user = await this.prismaPostgres.client.users.findUnique({
      where: {
        id,
      },
    });

    if (!user) throw new RecordNotFoundException(USER_NOT_FOUND);

    await this.redisService.setCacheKey(
      `${this.configService.get('usersRedisKey')}:${id}`,
      user,
      RedisTTL.EVERY_5_DAYS,
    );

    return user;
  }

  private async cacheAndReturnUserByEmail(email: string) {
    const user = await this.prismaPostgres.client.users.findFirst({
      where: { email, status: UserStatusEnum.active },
    });

    if (!user) throw new InvalidCredentialsException();

    await this.redisService.setCacheKey(
      `${this.configService.get('usersRedisKey')}:${email}`,
      user,
      RedisTTL.EVERY_5_DAYS,
    );

    return user;
  }

  private async updateUser(id: number, updateUserInput: Partial<User>) {
    const updatedUser = await this.prismaPostgres.client.users.update({
      where: { id },
      data: updateUserInput,
    });

    if (!updatedUser) throw new RecordNotFoundException(USER_NOT_FOUND);
    await this.deleteCacheKeys(updatedUser.id, updatedUser.email);
    this.pubSub.publish(USER_UPDATED, { userUpdated: updatedUser });

    return updatedUser;
  }

  private async deleteUser(id: number) {
    const user = await this.findOne(id);

    await this.prismaPostgres.client.$transaction(async (prisma) => {
      await this.tasksService.removeUserTasks(id);
      await prisma.users.delete({ where: { id } });
    });

    await this.deleteCacheKeys(user.id, user.email);
    this.pubSub.publish(USER_DELETED, { userDeleted: user });

    return user;
  }

  private async clearUsersCache() {
    await this.redisService.deleteCacheKey(
      this.configService.get('usersRedisKey') as string,
    );
  }

  private async cacheAndReturnUsers() {
    const users = await this.prismaPostgres.client.users.findMany();
    await this.redisService.setCacheKey(
      this.configService.get('usersRedisKey') as string,
      users,
      RedisTTL.EVERY_5_DAYS,
    );
    return users;
  }

  async deleteCacheKeys(id: number, email: string) {
    await this.redisService.deleteMultipleCacheKeys([
      `${this.configService.get('usersRedisKey')}`,
      `${this.configService.get('usersRedisKey')}:${id}`,
      `${this.configService.get('usersRedisKey')}:${email}`,
    ]);
  }

  getPubSub() {
    return this.pubSub;
  }

  /**
   * Generate Access & Refresh Tokens
   */
  private async generateTokens(payload: { email: string }) {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        this.jwtService.signAsync(payload, {
          secret: this.configService.get('jwtAccessSecret'),
          expiresIn: this.configService.get('jwtAccessExpiryTime'),
        }),
        this.jwtService.signAsync(payload, {
          secret: this.configService.get('jwtRefreshSecret'),
          expiresIn: this.configService.get('jwtRefreshExpiryTime'),
        }),
      ]);

      return { accessToken, refreshToken };
    } catch (error) {
      throw new InternalServerErrorException('Failed to generate tokens.');
    }
  }
}
