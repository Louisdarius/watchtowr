import {
  Resolver,
  Query,
  Mutation,
  Args,
  Int,
  Context,
  Subscription,
} from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { SetMetadata, UseFilters, UseGuards } from '@nestjs/common';
import { PrismaExceptionFilter } from '../exception-filter/prisma-exception-filter';
import { JwtAuthGuard } from '../auth/auth.jwt.guard';
import { UpdateMyProfileInput } from './dto/update-my-profile.input';
import { RolesGuard } from '../guards/roles.guard';
import { RoleLevelEnum } from './enums/user.enum';
import { USER_CREATED } from '../utils/constants';
import { PubSub } from 'graphql-subscriptions';
import { Auth } from '../auth/entities/auth.entity';
import { USER_DELETED, USER_UPDATED } from '../utils/constants';

@Resolver(() => User)
@UseFilters(PrismaExceptionFilter)
export class UsersResolver {
  private pubSub: PubSub;

  constructor(private readonly usersService: UsersService) {
    this.pubSub = usersService.getPubSub();
  }

  @Mutation(() => Auth)
  createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
    return this.usersService.create(createUserInput);
  }

  @Query(() => [User], { name: 'users' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [RoleLevelEnum.admin])
  findAll() {
    return this.usersService.findAll();
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  async me(@Context() context) {
    return this.usersService.me(context.req.user);
  }

  @Query(() => User, { name: 'user' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [RoleLevelEnum.admin])
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.usersService.findOne(id);
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [RoleLevelEnum.admin])
  updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
    return this.usersService.update(updateUserInput.id, updateUserInput);
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard)
  updateMyProfile(
    @Args('updateMyProfileInput') updateMyProfileInput: UpdateMyProfileInput,
    @Context() context,
  ) {
    return this.usersService.updateMyProfile(
      context.req.user.id,
      updateMyProfileInput,
    );
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard)
  async removeMyProfile(@Context() context) {
    return await this.usersService.removeMyProfile(context.req.user.id);
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [RoleLevelEnum.admin])
  removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.usersService.remove(id);
  }

  @Subscription(() => User, {
    resolve: (payload) => payload.userCreated,
  })
  userCreated() {
    return this.pubSub.asyncIterableIterator(USER_CREATED);
  }

  @Subscription(() => User, {
    resolve: (payload) => payload.userUpdated,
  })
  userUpdated() {
    return this.pubSub.asyncIterableIterator(USER_UPDATED);
  }

  @Subscription(() => User, {
    resolve: (payload) => payload.userDeleted,
  })
  userDeleted() {
    return this.pubSub.asyncIterableIterator(USER_DELETED);
  }
}
