import type {INestApplication} from '@nestjs/common';
import request from 'supertest';
import type {App} from 'supertest/types.js';
import {signUp} from './support/session.js';
import {createTestApp, resetDatabase} from './support/test-app.js';

describe('cross-site request forgery', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  it('refuses sign-out from another origin, so the session stays', async () => {
    const anette = await signUp(app, 'anette');

    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', anette)
      .set('Origin', 'https://evil.example')
      .expect(403);

    await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', anette).expect(200);
  });
});
