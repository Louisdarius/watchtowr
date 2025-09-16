import { Test, TestingModule } from '@nestjs/testing';
import { UsersResolver } from './users.resolver';
import { UsersService } from './users.service';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { MailerService } from '../mailer/mailer.service';
import { TasksService } from '../tasks/tasks.service';
import { JwtService } from '@nestjs/jwt';

describe('UsersResolver', () => {
  let resolver: UsersResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersResolver,
        UsersService,
        TasksService,
        {
          provide: 'PrismaServicePostgres',
          useValue: {
            client: {
              tasks: {
                create: jest.fn(),
                findMany: jest.fn(),
                findUnique: jest.fn(),
                update: jest.fn(),
                delete: jest.fn(),
                deleteMany: jest.fn(),
              },
            },
          },
        },
        {
          provide: BcryptService,
          useValue: {
            comparePasswords: jest.fn(),
            hashPassword: jest.fn(),
          },
        },
        {
          provide: BcryptService,
          useValue: {
            comparePasswords: jest.fn(),
            hashPassword: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => key),
          },
        },
        {
          provide: MailerService,
          useValue: {
            autoEmail: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
            verify: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {
            getCacheKey: jest.fn(),
            setCacheKey: jest.fn(),
            deleteMultipleCacheKeys: jest.fn(),
          },
        },
      ],
    }).compile();

    resolver = module.get<UsersResolver>(UsersResolver);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });
});
