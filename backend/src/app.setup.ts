import type {INestApplication} from '@nestjs/common';

/** HTTP setup shared by main.ts and the e2e tests, so tests exercise the real app. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
}
