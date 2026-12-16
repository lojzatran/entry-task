import type {INestApplication} from '@nestjs/common';
import type {OpenAPIObject, ResponseObject} from '@nestjs/swagger';
import {readFile} from 'node:fs/promises';
import request from 'supertest';
import type {App} from 'supertest/types.js';
import {buildOpenApiDocument} from '../src/openapi/openapi.js';
import {OPENAPI_FILE, renderOpenApiYaml} from '../src/openapi/openapi-yaml.js';
import {setCookie} from './support/session.js';
import {createTestApp, resetDatabase} from './support/test-app.js';

describe('OpenAPI', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('serves Swagger UI and the document without a session', async () => {
    await http()
      .get('/api/doc')
      .expect(200)
      .expect('Content-Type', /text\/html/);
    const response = await http().get('/api/doc-json').expect(200);

    expect(response.body).toEqual(JSON.parse(JSON.stringify(buildOpenApiDocument(app))));
  });

  describe('document', () => {
    let document: OpenAPIObject;

    beforeAll(() => {
      document = buildOpenApiDocument(app);
    });

    it('lists the paths with the /api prefix the app serves them at', () => {
      expect(Object.keys(document.paths)).toEqual([
        '/api/auth/register',
        '/api/auth/login',
        '/api/auth/logout',
        '/api/auth/me',
        '/api/todos',
        '/api/todos/{key}',
      ]);
    });

    it('gives every response with a body a schema, so typed clients get more than unknown', () => {
      const missing = Object.entries(document.paths).flatMap(([path, item]) =>
        (['get', 'post', 'patch', 'delete'] as const).flatMap((method) =>
          Object.entries(item[method]?.responses ?? {}).flatMap(([status, response]) => {
            const content = Object.values((response as ResponseObject).content ?? {});
            const typed = content.length > 0 && content.every((media) => media.schema);
            return status === '204' || typed ? [] : [`${method.toUpperCase()} ${path} ${status}`];
          })
        )
      );

      expect(missing).toEqual([]);
    });

    it('names the cookie that sign-in sets', async () => {
      await resetDatabase(app);
      const response = await http()
        .post('/api/auth/register')
        .send({username: 'anette', password: 'correct-horse'});

      const scheme = document.components?.securitySchemes?.cookie;
      expect(scheme).toMatchObject({type: 'apiKey', in: 'cookie'});
      expect(setCookie(response)).toMatch(new RegExp(`^${(scheme as {name: string}).name}=`));
    });

    it('matches the committed openapi.yaml (run `npm run openapi:export` to update it)', async () => {
      expect(await renderOpenApiYaml(document)).toBe(await readFile(OPENAPI_FILE, 'utf8'));
    });
  });
});
