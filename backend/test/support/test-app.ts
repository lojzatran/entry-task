import type {INestApplication} from '@nestjs/common';
import {Test} from '@nestjs/testing';
import {DataSource} from 'typeorm';
import {AppModule} from '../../src/app.module.js';
import {configureApp} from '../../src/app.setup.js';

/** The real app on the test database. */
export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({imports: [AppModule]}).compile();
  const app = moduleRef.createNestApplication({logger: ['error']});
  configureApp(app);
  await app.init();
  return app;
}

export async function resetDatabase(app: INestApplication): Promise<void> {
  await app.get(DataSource).query('TRUNCATE "sessions", "todos", "users" CASCADE');
}
