import {AuthenticationModule} from '@nestjs/authentication';
import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {User} from '../users/user.entity.js';
import {AuthController} from './auth.controller.js';
import {AuthService} from './auth.service.js';
import {SessionAuth} from './session-auth.provider.js';
import {SESSION_COOKIE} from './session-cookie.js';
import {Session} from './session.entity.js';
import {TypeOrmSessionStore} from './typeorm-session.store.js';

/**
 * Server-side sessions from @nestjs/authentication with their default settings apart from the
 * cookie's name: an HttpOnly, Secure, SameSite=Lax cookie, 7 days absolute and 1 day idle. Its
 * global guard requires a signed-in user on every route not marked @Public().
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([User, Session]),
    AuthenticationModule.forRoot({session: {cookieName: SESSION_COOKIE}}),
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionAuth, TypeOrmSessionStore],
})
export class AuthModule {}
