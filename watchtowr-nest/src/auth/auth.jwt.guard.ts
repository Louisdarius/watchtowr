import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { InvalidTokenException } from '../exceptions/invalid-token.exception';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const gqlRequest = ctx.getContext()?.req;

    return gqlRequest ? gqlRequest : context.switchToHttp().getRequest();
  }

  handleRequest(
    err: unknown,
    user: User,
    info: Error | JsonWebTokenError | TokenExpiredError | null,
    context: ExecutionContext,
    status?: number,
  ) {
    if (info instanceof TokenExpiredError) {
      throw new UnauthorizedException('jwtExpired');
    }

    if (info instanceof JsonWebTokenError) {
      throw new InvalidTokenException();
    }

    if (info instanceof Error) {
      throw new UnauthorizedException('noAuthToken');
    }

    return super.handleRequest(err, user, info, context, status);
  }
}
