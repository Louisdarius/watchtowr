import {
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaClient as PrismaPostgresClient } from '@watchtowr/postgres-client';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SignInInput } from './dto/sign-in.input';
import { UsersService } from '../users/users.service';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { CustomPrismaService } from 'nestjs-prisma';
import { JwtPayload } from 'jsonwebtoken';
import { InvalidTokenException } from '../exceptions/invalid-token.exception';
import { RefreshTokenInput } from './dto/refresh-token-input';
import { RequestResetPasswordInput } from './dto/request-reset-password.input';
import { ResetPasswordInput } from './dto/reset-password.input';
import { InvalidCredentialsException } from '../exceptions/invalid-credentials.exception';
import { MailerService } from '../mailer/mailer.service';
import emailOutputs from '../mailer/emailOutputs';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @Inject('PrismaServicePostgres')
    private prismaPostgres: CustomPrismaService<PrismaPostgresClient>,
    private readonly bcryptService: BcryptService,
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private usersService: UsersService,
    private readonly mailerService: MailerService,
  ) {}

  /**
   * Sign in
   */
  async signIn(signInDto: SignInInput) {
    const { email, password } = signInDto;

    const user = await this.usersService.findOneByEmail(email);

    // Validate the password
    const isPasswordValid = this.bcryptService.comparePasswords(
      password,
      user.password,
    );
    if (!isPasswordValid) throw new InvalidCredentialsException();

    // Generate tokens
    const tokens = await this.generateTokens({ email });

    return { user, ...tokens };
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

  /**
   * Refresh the access token using refreshToken
   */
  async refreshToken({ refreshToken }: RefreshTokenInput) {
    try {
      const decoded = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('jwtRefreshSecret'),
      });

      return {
        accessToken: await this.jwtService.signAsync(
          { email: decoded.email },
          {
            secret: this.configService.get('jwtAccessSecret'),
            expiresIn: this.configService.get('jwtAccessExpiryTime'),
          },
        ),
      };
    } catch (error) {
      throw new InvalidTokenException();
    }
  }

  /**
   * Validate an access token
   */
  async validateToken(accessToken: string) {
    try {
      const decoded = this.jwtService.verify(accessToken, {
        secret: this.configService.get('jwtAccessSecret'),
      });
      if (!decoded) throw new UnauthorizedException();

      return { ...decoded, accessToken };
    } catch (error) {
      throw new UnauthorizedException();
    }
  }

  /**
   * Request a password reset link via email
   */
  async requestResetPassword(
    requestResetPasswordInput: RequestResetPasswordInput,
  ) {
    const { email } = requestResetPasswordInput;
    const user = await this.usersService.findOneByEmail(email);

    // Generate the access token
    const accessToken = await this.jwtService.signAsync(
      { email },
      {
        secret: this.configService.get('jwtAccessSecret'),
        expiresIn: this.configService.get('jwtAccessExpiryTime'),
      },
    );

    await this.forgotPasswordEmailOutput(user as User, accessToken);

    return { accessToken };
  }

  /**
   * Reset the password
   */
  async resetPassword({
    accessToken,
    email,
    password,
    currentPassword,
  }: ResetPasswordInput) {
    const user = await this.usersService.findOneByEmail(email);

    // If the user provided their current password, validate it
    if (currentPassword) {
      const isPasswordValid = this.bcryptService.comparePasswords(
        currentPassword,
        user.password,
      );
      if (!isPasswordValid) throw new InvalidCredentialsException();
    }

    // Validate token before allowing password reset
    await this.validateToken(accessToken);

    const encodedPassword = this.bcryptService.hashPassword(password);

    await this.prismaPostgres.client.users.update({
      where: { email },
      data: { password: encodedPassword },
    });

    return true;
  }

  /**
   * Validate a user using JWT payload
   */
  async validateUser(payload: JwtPayload) {
    const { email } = payload;
    return await this.usersService.findOneByEmail(email);
  }

  /**
   * Private Methods (Encapsulation & Reusability)
   **/

  private async forgotPasswordEmailOutput(
    user: User,
    accessToken: string,
  ): Promise<void> {
    const resetPasswordLink = `${this.configService.get('frontendUrl')}?reset-password&token=${accessToken}`;
    const output = emailOutputs.forgotPasswordEmailOutput(
      user,
      resetPasswordLink,
    );
    await this.mailerService.autoEmail(user.email, 'Forgot Password', output);
  }
}
