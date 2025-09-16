import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersResolver } from './users.resolver';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { AuthService } from '../auth/auth.service';
import { RedisModule } from '../redis/redis.module';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '../mailer/mailer.service';
import { TasksModule } from '../tasks/tasks.module';
import { JwtService } from '@nestjs/jwt';

@Module({
  providers: [
    UsersResolver,
    UsersService,
    BcryptService,
    AuthService,
    ConfigService,
    MailerService,
    JwtService,
  ],
  imports: [RedisModule, TasksModule],
  exports: [UsersService],
})
export class UsersModule {}
