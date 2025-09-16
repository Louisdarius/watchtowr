import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { GraphQLModule } from '@nestjs/graphql';
import { redisStore } from 'cache-manager-redis-store';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { CustomPrismaModule } from 'nestjs-prisma';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaClient as PrismaPostgres } from '@watchtowr/postgres-client';
import configuration from '../config/configuration';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { BcryptService } from './bcrypt/bcrypt.service';
import { RedisService } from './redis/redis.service';
import { MailerService } from './mailer/mailer.service';
import { Logger } from '@nestjs/common';

// Inside your AppModule or wherever GraphQLModule is set up
const logger = new Logger('GraphQL');

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      playground: true,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      subscriptions: {
        'graphql-ws': {
          path: '/graphql',
        },
        'subscriptions-transport-ws': true,
      },
    }),

    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        store: await redisStore({
          url: configService.get('redisUrl'),
          ttl: 5000, // 5 seconds
        }),
      }),
      isGlobal: true,
      inject: [ConfigService],
    }),

    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),

    CustomPrismaModule.forRoot({
      name: 'PrismaServicePostgres',
      client: new PrismaPostgres(),
      isGlobal: true,
    }),

    AuthModule,
    UsersModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService, BcryptService, RedisService, MailerService],
})
export class AppModule {}
