import type {INestApplication} from '@nestjs/common';
import {authenticationStoreContract} from '@nestjs/authentication/testing';
import {TypeOrmSessionStore} from '../src/auth/typeorm-session.store.js';
import {createTestApp, resetDatabase} from './support/test-app.js';

// The official @nestjs/authentication contract, run against the Postgres store.
describe('TypeOrmSessionStore', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const cases = authenticationStoreContract(
    async () => {
      await resetDatabase(app);
      return {sessions: app.get(TypeOrmSessionStore)};
    },
    {contracts: ['sessions'], concurrent: true}
  );

  it.each(cases.map((contractCase) => [contractCase.name, contractCase] as const))(
    '%s',
    (_name, contractCase) => contractCase.run()
  );
});
