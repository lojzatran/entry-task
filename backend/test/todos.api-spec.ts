import type {INestApplication} from '@nestjs/common';
import request from 'supertest';
import type {App} from 'supertest/types.js';
import {DataSource} from 'typeorm';
import {signUp} from './support/session.js';
import {createTestApp, resetDatabase} from './support/test-app.js';

describe('todos', () => {
  let app: INestApplication<App>;
  let anette: string;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDatabase(app);
    anette = await signUp(app, 'anette');
  });

  const http = () => request(app.getHttpServer());
  const as = (cookie: string) => ({
    get: (path: string) => http().get(path).set('Cookie', cookie),
    post: (path: string, body: object) => http().post(path).set('Cookie', cookie).send(body),
    patch: (path: string, body: object) => http().patch(path).set('Cookie', cookie).send(body),
    delete: (path: string) => http().delete(path).set('Cookie', cookie),
  });
  const create = async (cookie: string, title: string) =>
    (await as(cookie).post('/api/todos', {title}).expect(201)).body.key as string;

  it('is 401 without a session', async () => {
    await http().get('/api/todos').expect(401);
  });

  describe('create', () => {
    it('returns the new todo with the next key', async () => {
      const response = await as(anette)
        .post('/api/todos', {title: '  Buy milk ', description: 'Two litres'})
        .expect(201);

      expect(response.body).toEqual({
        key: 'ZEN00001',
        title: 'Buy milk',
        description: 'Two litres',
        completed: false,
      });
    });

    it('stores a missing or blank description as null', async () => {
      const missing = await as(anette).post('/api/todos', {title: 'A'}).expect(201);
      const blank = await as(anette).post('/api/todos', {title: 'B', description: '  '});

      expect(missing.body.description).toBeNull();
      expect(blank.body.description).toBeNull();
    });

    it('rejects a blank or too long title and a too long description', async () => {
      const response = await as(anette)
        .post('/api/todos', {title: '   ', description: 'x'.repeat(5001)})
        .expect(400);

      expect(response.body.violations).toEqual([
        {field: 'title', message: expect.any(String)},
        {field: 'description', message: expect.any(String)},
      ]);
      await as(anette)
        .post('/api/todos', {title: 'x'.repeat(256)})
        .expect(400);
    });
  });

  describe('keys', () => {
    it('count up per user, starting at 1 for every user', async () => {
      expect(await create(anette, 'A')).toBe('ZEN00001');
      expect(await create(anette, 'B')).toBe('ZEN00002');

      const bruno = await signUp(app, 'bruno');
      expect(await create(bruno, 'C')).toBe('ZEN00001');
    });

    it('are never reused after a delete', async () => {
      await create(anette, 'A');
      await create(anette, 'B');
      await as(anette).delete('/api/todos/ZEN00002').expect(204);

      expect(await create(anette, 'C')).toBe('ZEN00003');
    });

    it('stay sequential and unique when one user creates many todos at once', async () => {
      const count = 20;

      const responses = await Promise.all(
        Array.from({length: count}, (_, i) => as(anette).post('/api/todos', {title: `T${i}`}))
      );

      expect(responses.map((response) => response.status)).toEqual(Array(count).fill(201));
      const keys = responses.map((response) => response.body.key as string).sort();
      expect(keys).toEqual(
        Array.from({length: count}, (_, i) => `ZEN${String(i + 1).padStart(5, '0')}`)
      );
    });

    it('fail with 500 once the digits run out, without creating anything', async () => {
      const db = app.get(DataSource);
      await db.query("UPDATE users SET todo_sequence = 99999 WHERE username = 'anette'");

      const response = await as(anette).post('/api/todos', {title: 'One too many'}).expect(500);

      expect(response.body).toMatchObject({
        status: 500,
        detail: expect.stringMatching(/exhausted/),
      });
      expect(await db.query('SELECT key FROM todos')).toEqual([]);
      const [user] = await db.query("SELECT todo_sequence FROM users WHERE username = 'anette'");
      expect(user.todo_sequence).toBe(99999);
    });
  });

  describe('read', () => {
    it('lists only own todos, ordered by key', async () => {
      await create(anette, 'A');
      await create(anette, 'B');
      await create(await signUp(app, 'bruno'), 'Not yours');

      const response = await as(anette).get('/api/todos').expect(200);

      expect(response.body.map((todo: {title: string}) => todo.title)).toEqual(['A', 'B']);
    });

    it('returns one todo by its key, or 404', async () => {
      const key = await create(anette, 'A');

      await as(anette).get(`/api/todos/${key}`).expect(200);
      const response = await as(anette).get('/api/todos/ZEN00099').expect(404);
      expect(response.body).toMatchObject({status: 404, detail: 'Todo not found.'});
    });
  });

  describe('update', () => {
    it('changes only the given fields', async () => {
      const key = await create(anette, 'A');

      await as(anette).patch(`/api/todos/${key}`, {completed: true}).expect(200);
      const response = await as(anette)
        .patch(`/api/todos/${key}`, {title: 'Renamed', description: 'Now with text'})
        .expect(200);

      expect(response.body).toEqual({
        key,
        title: 'Renamed',
        description: 'Now with text',
        completed: true,
      });
      await as(anette).get(`/api/todos/${key}`).expect(200, response.body);
    });

    it('clears the description with null or a blank string', async () => {
      const key = (
        await as(anette).post('/api/todos', {title: 'A', description: 'Text'}).expect(201)
      ).body.key;

      const cleared = await as(anette).patch(`/api/todos/${key}`, {description: null});
      expect(cleared.body.description).toBeNull();

      await as(anette).patch(`/api/todos/${key}`, {description: 'Text'});
      const blanked = await as(anette).patch(`/api/todos/${key}`, {description: ' '});
      expect(blanked.body.description).toBeNull();
    });

    it('rejects invalid changes and changes without a known field', async () => {
      const key = await create(anette, 'A');

      await as(anette).patch(`/api/todos/${key}`, {}).expect(400);
      await as(anette).patch(`/api/todos/${key}`, {unknown: 1}).expect(400);
      const response = await as(anette)
        .patch(`/api/todos/${key}`, {title: '', completed: 'yes'})
        .expect(400);

      expect(response.body.violations.map((v: {field: string}) => v.field)).toEqual([
        'title',
        'completed',
      ]);
    });
  });

  describe('delete', () => {
    it('removes the todo, and is 204 also when it is already gone', async () => {
      const key = await create(anette, 'A');

      await as(anette).delete(`/api/todos/${key}`).expect(204);
      await as(anette).get(`/api/todos/${key}`).expect(404);

      await as(anette).delete(`/api/todos/${key}`).expect(204);
      await as(anette).delete('/api/todos/ZEN00099').expect(204);
    });
  });

  describe("another user's todo", () => {
    it('cannot be read, changed or deleted, and its existence is not revealed', async () => {
      const key = await create(anette, 'Private');
      const bruno = await signUp(app, 'bruno');

      await as(bruno).get(`/api/todos/${key}`).expect(404);
      await as(bruno).patch(`/api/todos/${key}`, {completed: true}).expect(404);
      // The same 204 as for a key nobody has, and nothing is deleted.
      await as(bruno).delete(`/api/todos/${key}`).expect(204);

      await as(anette)
        .get(`/api/todos/${key}`)
        .expect(200, {key, title: 'Private', description: null, completed: false});
    });
  });
});
