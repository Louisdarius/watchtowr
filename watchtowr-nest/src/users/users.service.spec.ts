import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { TasksService } from '../tasks/tasks.service';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '../mailer/mailer.service';
import { RedisService } from '../redis/redis.service';
import { JwtService } from '@nestjs/jwt';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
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
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
            verify: jest.fn(),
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
          provide: RedisService,
          useValue: {
            getCacheKey: jest.fn(),
            setCacheKey: jest.fn(),
            deleteMultipleCacheKeys: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
