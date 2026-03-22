import { ApolloServerPlugin, GraphQLRequestContext, GraphQLRequestListener } from '@apollo/server';
import { Plugin } from '@nestjs/apollo';
import { Logger } from '@nestjs/common';

@Plugin()
export class ApolloLoggingPlugin implements ApolloServerPlugin {
  private readonly logger = new Logger('ApolloServer');

  async requestDidStart(
    requestContext: GraphQLRequestContext<any>,
  ): Promise<GraphQLRequestListener<any>> {
    const operationName = requestContext.request.operationName || 'Anonymous';

    return {
      async willSendResponse(requestContext) {
        try {
          const { response, contextValue } = requestContext;
          const user = contextValue?.req?.user;
          const res = contextValue?.res;

          // Safely set headers if we have a user and response object
          if (user && res && !res.headersSent) {
            res.setHeader('X-Tenant-ID', user.tenant_id || '');
            res.setHeader('X-User-Role', user.role || '');
          }

          // Safely log GraphQL errors without crashing
          if (response?.body?.kind === 'single' && response.body.singleResult?.errors) {
            this.logger.error(
              `GraphQL Error in ${operationName}: ${JSON.stringify(response.body.singleResult.errors)}`
            );
          }
        } catch (err: any) {
          // Ensure plugin errors never crash the main request
          console.error('Logging Plugin Error:', err.message);
        }
      },
    };
  }
}
