import {
  Injectable,
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlArgumentsHost } from '@nestjs/graphql';
import { Prisma } from '@prisma/client';

@Catch()
@Injectable()
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost): void {
    const gqlHost = GqlArgumentsHost.create(host);

    this.logger.error(exception); // Log the error for debugging

    // Handle standard NestJS HTTP exceptions
    if (exception instanceof HttpException) {
      throw exception; // GraphQL will handle HttpException properly
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    switch (exception.code) {
      case 'P2002': // Unique constraint violation
        status = HttpStatus.CONFLICT;
        message = `${exception?.meta?.target || 'It'} has already been used!`;
        break;
      case 'P2000': // Value too long for column
        status = HttpStatus.BAD_REQUEST;
        message = 'Bad request!';
        break;
      case 'P2025': // Record not found
        status = HttpStatus.NOT_FOUND;
        message = exception?.meta?.cause || 'Record not found';
        break;
      default:
        break;
    }

    // Throw GraphQL-friendly error
    throw new HttpException(
      {
        statusCode: status,
        message,
        error: exception.code || 'Unknown Error',
      },
      status,
    );
  }
}
