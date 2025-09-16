import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { BcryptService } from '../bcrypt/bcrypt.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '../mailer/mailer.service';
import { InvalidTokenException } from '../exceptions/invalid-token.exception';
import { User } from '../users/entities/user.entity';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let bcryptService: BcryptService;
  let jwtService: JwtService;
  let configService: ConfigService;
  let mailerService: MailerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findOneByEmail: jest.fn(),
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
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key) => {
              const mockConfig = {
                jwtAccessSecret: 'test-access-secret',
                jwtRefreshSecret: 'test-refresh-secret',
                jwtAccessExpiryTime: '1h',
                jwtRefreshExpiryTime: '7d',
                frontendUrl: 'http://localhost:3000',
              };
              return mockConfig[key];
            }),
          },
        },
        {
          provide: MailerService,
          useValue: {
            autoEmail: jest.fn(),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    bcryptService = module.get<BcryptService>(BcryptService);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
    mailerService = module.get<MailerService>(MailerService);
  });

  describe('signIn', () => {
    it('should sign in a user and return tokens', async () => {
      const mockUser = {
        email: 'test@example.com',
        password: 'hashedPassword',
      } as User;
      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      jest.spyOn(usersService, 'findOneByEmail').mockResolvedValue(mockUser);
      jest.spyOn(bcryptService, 'comparePasswords').mockReturnValue(true);
      jest
        .spyOn(authService as any, 'generateTokens')
        .mockResolvedValue(mockTokens);

      const result = await authService.signIn({
        email: 'test@example.com',
        password: 'password',
      });

      expect(result).toEqual({ user: mockUser, ...mockTokens });
      expect(usersService.findOneByEmail).toHaveBeenCalledWith(
        'test@example.com',
      );
      expect(bcryptService.comparePasswords).toHaveBeenCalledWith(
        'password',
        'hashedPassword',
      );
    });
  });

  describe('generateTokens', () => {
    it('should generate access and refresh tokens', async () => {
      jest
        .spyOn(jwtService, 'signAsync')
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await authService['generateTokens']({
        email: 'test@example.com',
      });

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
    });
  });

  describe('refreshToken', () => {
    it('should return a new access token', async () => {
      jest
        .spyOn(jwtService, 'verify')
        .mockReturnValue({ email: 'test@example.com' });
      jest.spyOn(jwtService, 'signAsync').mockResolvedValue('new-access-token');

      const result = await authService.refreshToken({
        refreshToken: 'valid-refresh-token',
      });

      expect(result).toEqual({ accessToken: 'new-access-token' });
      expect(jwtService.verify).toHaveBeenCalledWith('valid-refresh-token', {
        secret: 'test-refresh-secret',
      });
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { email: 'test@example.com' },
        { secret: 'test-access-secret', expiresIn: '1h' },
      );
    });

    it('should throw InvalidTokenException if token is invalid', async () => {
      jest.spyOn(jwtService, 'verify').mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(
        authService.refreshToken({ refreshToken: 'invalid-token' }),
      ).rejects.toThrow(InvalidTokenException);
    });
  });

  describe('validateToken', () => {
    it('should validate token and return decoded payload', async () => {
      jest
        .spyOn(jwtService, 'verify')
        .mockReturnValue({ email: 'test@example.com' });

      const result = await authService.validateToken('valid-access-token');

      expect(result).toEqual({
        email: 'test@example.com',
        accessToken: 'valid-access-token',
      });
      expect(jwtService.verify).toHaveBeenCalledWith('valid-access-token', {
        secret: 'test-access-secret',
      });
    });

    it('should throw UnauthorizedException if token is invalid', async () => {
      jest.spyOn(jwtService, 'verify').mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(
        authService.validateToken('invalid-token'),
      ).rejects.toThrow();
    });
  });

  describe('requestResetPassword', () => {
    it('should send reset password email', async () => {
      const mockUser = { email: 'test@example.com' } as User;
      jest.spyOn(usersService, 'findOneByEmail').mockResolvedValue(mockUser);
      jest.spyOn(jwtService, 'signAsync').mockResolvedValue('reset-token');
      jest.spyOn(mailerService, 'autoEmail').mockResolvedValue(undefined);

      const result = await authService.requestResetPassword({
        email: 'test@example.com',
      });

      expect(result).toEqual({ accessToken: 'reset-token' });
      expect(mailerService.autoEmail).toHaveBeenCalled();
    });
  });

  describe('validateUser', () => {
    it('should return user if found', async () => {
      const mockUser = { email: 'test@example.com' } as User;
      jest.spyOn(usersService, 'findOneByEmail').mockResolvedValue(mockUser);

      const result = await authService.validateUser({
        email: 'test@example.com',
      });

      expect(result).toEqual(mockUser);
      expect(usersService.findOneByEmail).toHaveBeenCalledWith(
        'test@example.com',
      );
    });
  });
});
