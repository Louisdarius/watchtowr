import { Test, TestingModule } from '@nestjs/testing';
import { AuthResolver } from './auth.resolver';
import { AuthService } from './auth.service';
import { SignInInput } from './dto/sign-in.input';
import { RefreshTokenInput } from './dto/refresh-token-input';
import { RequestResetPasswordInput } from './dto/request-reset-password.input';
import { ResetPasswordInput } from './dto/reset-password.input';
import { Auth } from './entities/auth.entity';
import { RefreshToken } from './entities/refresh-token.entity';

describe('AuthResolver', () => {
  let authResolver: AuthResolver;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthResolver,
        {
          provide: AuthService,
          useValue: {
            signIn: jest.fn(),
            refreshToken: jest.fn(),
            requestResetPassword: jest.fn(),
            resetPassword: jest.fn(),
          },
        },
      ],
    }).compile();

    authResolver = module.get<AuthResolver>(AuthResolver);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(authResolver).toBeDefined();
  });

  describe('signIn', () => {
    it('should call authService.signIn with correct input', async () => {
      const signInInput: SignInInput = {
        email: 'test@example.com',
        password: 'password123',
      };
      const mockAuthResponse: Auth = { accessToken: 'mockToken' } as Auth;

      (authService.signIn as jest.Mock).mockResolvedValue(mockAuthResponse);

      const result = await authResolver.signIn(signInInput);
      expect(authService.signIn).toHaveBeenCalledWith(signInInput);
      expect(result).toEqual(mockAuthResponse);
    });
  });

  describe('refreshToken', () => {
    it('should call authService.refreshToken with correct input', async () => {
      const refreshTokenInput: RefreshTokenInput = {
        refreshToken: 'mockRefreshToken',
      };
      const mockRefreshToken: RefreshToken = {
        token: 'newMockToken',
        accessToken: 'mockAccessToken',
      } as RefreshToken;

      (authService.refreshToken as jest.Mock).mockResolvedValue(
        mockRefreshToken,
      );

      const result = await authResolver.refreshToken(refreshTokenInput);
      expect(authService.refreshToken).toHaveBeenCalledWith(refreshTokenInput);
      expect(result).toEqual(mockRefreshToken);
    });
  });

  describe('requestResetPassword', () => {
    it('should call authService.requestResetPassword with correct input', async () => {
      const requestResetPasswordInput: RequestResetPasswordInput = {
        email: 'test@example.com',
      };
      const mockResponse = {
        token: 'resetToken',
        accessToken: 'mockAccessToken',
      } as RefreshToken;

      (authService.requestResetPassword as jest.Mock).mockResolvedValue(
        mockResponse,
      );

      const result = await authResolver.requestResetPassword(
        requestResetPasswordInput,
      );
      expect(authService.requestResetPassword).toHaveBeenCalledWith(
        requestResetPasswordInput,
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('resetPassword', () => {
    it('should call authService.resetPassword with correct input', async () => {
      const resetPasswordInput: ResetPasswordInput = {
        email: 'cyrille@gmail.com',
        accessToken: 'shshshsysys',
        password: 'Pas12345678456788!',
        confirmPassword: 'Pas12345678456788!',
        currentPassword: 'Pas12678456788!',
      };

      (authService.resetPassword as jest.Mock).mockResolvedValue(true);

      const result = await authResolver.resetPassword(resetPasswordInput);
      expect(authService.resetPassword).toHaveBeenCalledWith(
        resetPasswordInput,
      );
      expect(result).toBe(true);
    });
  });
});
