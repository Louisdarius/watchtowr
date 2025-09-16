import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthResolver } from './auth.resolver';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { JwtStrategy } from './auth.jwt.strategy';
import { MailerService } from '../mailer/mailer.service';

@Module({
  providers: [
    AuthResolver,
    AuthService,
    BcryptService,
    JwtStrategy,
    MailerService,
  ],
  exports: [AuthService],
  imports: [
    UsersModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_ACCESS_SECRET,
    }),
  ],
})
export class AuthModule {}
