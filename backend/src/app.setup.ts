import {type INestApplication, StandardSchemaValidationPipe} from '@nestjs/common';
import {ProblemDetailsFilter} from './errors/problem-details.filter.js';
import {RequestValidationError} from './errors/request-validation.error.js';

/** HTTP setup shared by main.ts and the tests, so tests exercise the real app. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) => new RequestValidationError(issues),
    })
  );
  app.useGlobalFilters(new ProblemDetailsFilter());
  app.enableShutdownHooks();
}
