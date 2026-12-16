import type {INestApplication} from '@nestjs/common';
import request from 'supertest';
import type {App} from 'supertest/types.js';

/** The session cookie a response sets, with its attributes. */
export function setCookie(response: request.Response): string | undefined {
  return ([] as string[])
    .concat(response.headers['set-cookie'] ?? [])
    .find((cookie) => cookie.startsWith('__Host-sid='));
}

/** `name=value` to send back; supertest's agent would not send a Secure cookie over http. */
export function sessionCookie(response: request.Response): string {
  return setCookie(response)!.split(';')[0]!;
}

/** Registers a user and returns the cookie of their session. */
export async function signUp(app: INestApplication<App>, username: string): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({username, password: 'correct-horse'})
    .expect(201);
  return sessionCookie(response);
}
