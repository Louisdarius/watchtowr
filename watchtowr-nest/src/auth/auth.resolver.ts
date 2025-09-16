import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { Auth } from './entities/auth.entity';
import { SignInInput } from './dto/sign-in.input';
import { PrismaExceptionFilter } from '../exception-filter/prisma-exception-filter';
import { UseFilters } from '@nestjs/common';
import { RefreshTokenInput } from './dto/refresh-token-input';
import { RefreshToken } from './entities/refresh-token.entity';
import { RequestResetPasswordInput } from './dto/request-reset-password.input';
import { ResetPasswordInput } from './dto/reset-password.input';

@Resolver(() => Auth)
@UseFilters(PrismaExceptionFilter)
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => Auth)
  signIn(@Args('signInInput') signInInput: SignInInput) {
    return this.authService.signIn(signInInput);
  }

  @Mutation(() => RefreshToken)
  refreshToken(
    @Args('refreshTokenInput') refreshTokenInput: RefreshTokenInput,
  ) {
    return this.authService.refreshToken(refreshTokenInput);
  }

  @Mutation(() => RefreshToken)
  requestResetPassword(
    @Args('requestResetPasswordInput')
    requestResetPasswordInput: RequestResetPasswordInput,
  ) {
    return this.authService.requestResetPassword(requestResetPasswordInput);
  }

  @Mutation(() => Boolean)
  resetPassword(
    @Args('resetPasswordInput')
    resetPasswordInput: ResetPasswordInput,
  ) {
    return this.authService.resetPassword(resetPasswordInput);
  }
}
