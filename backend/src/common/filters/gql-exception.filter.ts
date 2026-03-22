import { Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { GqlArgumentsHost, GqlExceptionFilter } from '@nestjs/graphql';

@Catch(HttpException)
export class GqlHttpExceptionFilter implements GqlExceptionFilter {
  private readonly logger = new Logger('GqlExceptionFilter');

  catch(exception: HttpException, host: ArgumentsHost) {
    try {
      const gqlHost = GqlArgumentsHost.create(host);
      const info = gqlHost.getInfo();
      const status = exception?.getStatus ? exception.getStatus() : 500;
      const response = exception?.getResponse ? exception.getResponse() : (exception?.message || 'Unknown Error');

      // Log the error safely
      this.logger.error(
        `[${status}] GraphQL Error in ${info?.fieldName || 'Unknown'}: ${JSON.stringify(response)}`
      );
    } catch (err) {
      // Fallback if logging fails
      console.error('Filter Error:', exception?.message);
    }

    return exception;
  }
}
