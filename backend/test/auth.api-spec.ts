import type {INestApplication} from '@nestjs/common';
import request from 'supertest';
import type {App} from 'supertest/types.js';
import {DataSource} from 'typeorm';
import {createTestApp, resetDatabase} from './support/test-app.js';

const credentials = {username: 'anette', password: 'correct-horse'};

describe('auth', () => {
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

  const http = () => request(app.getHttpServer());
  const setCookie = (response: request.Response) =>
    ([] as string[])
      .concat(response.headers['set-cookie'] ?? [])
      .find((cookie) => cookie.startsWith('__Host-sid='));
  /** `name=value` to send back; supertest's agent would not send a Secure cookie over http. */
  const sessionCookie = (response: request.Response) => setCookie(response)!.split(';')[0]!;
  const sessionCount = async () =>
    Number((await app.get(DataSource).query('SELECT count(*) FROM sessions'))[0].count);

  describe('register', () => {
    it('creates the user, signs them in with a session and returns them', async () => {
      const response = await http().post('/api/auth/register').send(credentials).expect(201);

      expect(response.body).toEqual({id: expect.any(String), username: 'anette'});
      expect(setCookie(response)).toMatch(/; Path=\/; .*HttpOnly; Secure; SameSite=Lax/);
      expect(await sessionCount()).toBe(1);
      await http()
        .get('/api/auth/me')
        .set('Cookie', sessionCookie(response))
        .expect(200, response.body);
    });

    it('never returns or stores the plain password', async () => {
      const response = await http().post('/api/auth/register').send(credentials);
      const [row] = await app
        .get(DataSource)
        .query('SELECT password_hash FROM users WHERE id = $1', [response.body.id]);

      expect(JSON.stringify(response.body)).not.toContain('password');
      expect(row.password_hash).not.toContain('correct-horse');
    });

    it('rejects invalid input with a 400 problem listing each field', async () => {
      const response = await http()
        .post('/api/auth/register')
        .send({username: 'a b', password: 'short'})
        .expect(400)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toMatchObject({type: 'about:blank', title: 'Bad Request', status: 400});
      expect(response.body.violations).toEqual([
        {field: 'username', message: 'Use only letters, digits, dots, dashes and underscores'},
        {field: 'password', message: expect.stringMatching(/>=8 characters/)},
      ]);
    });

    it('rejects a taken username with 409', async () => {
      await http().post('/api/auth/register').send(credentials).expect(201);

      const response = await http()
        .post('/api/auth/register')
        .send({...credentials, password: 'another-password'})
        .expect(409);

      expect(response.body).toMatchObject({status: 409, detail: 'This username is already taken.'});
    });

    it('lets only one of two concurrent registrations of a username through', async () => {
      const statuses = await Promise.all(
        [1, 2].map(async () => (await http().post('/api/auth/register').send(credentials)).status)
      );

      expect(statuses.sort((a, b) => a - b)).toEqual([201, 409]);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await http().post('/api/auth/register').send(credentials).expect(201);
    });

    it('signs in with the right password', async () => {
      const response = await http().post('/api/auth/login').send(credentials).expect(200);

      expect(response.body).toEqual({id: expect.any(String), username: 'anette'});
      await http().get('/api/auth/me').set('Cookie', sessionCookie(response)).expect(200);
    });

    it('gives the same 401 for a wrong password and an unknown user', async () => {
      const wrongPassword = await http()
        .post('/api/auth/login')
        .send({...credentials, password: 'wrong-password'})
        .expect(401);
      const unknownUser = await http()
        .post('/api/auth/login')
        .send({...credentials, username: 'nobody'})
        .expect(401);

      expect(wrongPassword.body).toEqual(unknownUser.body);
      expect(setCookie(wrongPassword)).toBeUndefined();
    });
  });

  describe('me', () => {
    it('is 401 without a session', async () => {
      const response = await http()
        .get('/api/auth/me')
        .expect(401)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toEqual({type: 'about:blank', title: 'Unauthorized', status: 401});
    });

    it('is 401 with an unknown session token', async () => {
      const registered = await http().post('/api/auth/register').send(credentials);

      await http()
        .get('/api/auth/me')
        .set('Cookie', `${sessionCookie(registered).slice(0, -2)}xx`)
        .expect(401);
    });

    it('is 401 once the session has expired', async () => {
      const registered = await http().post('/api/auth/register').send(credentials);
      await app
        .get(DataSource)
        .query("UPDATE sessions SET expires_at = now() - interval '1 second'");

      await http().get('/api/auth/me').set('Cookie', sessionCookie(registered)).expect(401);
    });
  });

  describe('logout', () => {
    it('ends the session and clears the cookie', async () => {
      const registered = await http().post('/api/auth/register').send(credentials);

      const response = await http()
        .post('/api/auth/logout')
        .set('Cookie', sessionCookie(registered))
        .expect(204);

      expect(setCookie(response)).toMatch(/^__Host-sid=; .*Max-Age=0/);
      expect(await sessionCount()).toBe(0);
      // Unlike a cleared JWT, the old cookie is now useless even if someone kept a copy.
      await http().get('/api/auth/me').set('Cookie', sessionCookie(registered)).expect(401);
    });

    it('is 204 without a session', async () => {
      await http().post('/api/auth/logout').expect(204);
    });
  });
});
