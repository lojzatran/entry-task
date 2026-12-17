import {type INestApplication, StandardSchemaValidationPipe} from '@nestjs/common';
import {SwaggerModule} from '@nestjs/swagger';
import {ProblemDetailsFilter} from './errors/problem-details.filter.js';
import {RequestValidationError} from './errors/request-validation.error.js';
import {buildOpenApiDocument} from './openapi/openapi.js';

/** HTTP setup shared by main.ts and the tests, so tests exercise the real app. */
export function configureApp(app: INestApplication): void {
  // Refuses state-changing requests from other origins with 403.
  app.enableCsrfProtection();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) => new RequestValidationError(issues),
    })
  );
  app.useGlobalFilters(new ProblemDetailsFilter());
  // Serves Swagger UI at /api/doc and the document at /api/doc-json. The document is built
  // on the first request, so startup does not pay for it.
  SwaggerModule.setup('api/doc', app, () => buildOpenApiDocument(app));
  app.enableShutdownHooks();
}
