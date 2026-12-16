import {CurrentUser, Public, SignInService} from '@nestjs/authentication';
import {Body, Controller, Get, HttpCode, HttpStatus, Post} from '@nestjs/common';
import type {User} from '../users/user.entity.js';
import {toUserResponse, type UserResponse} from '../users/user.response.js';
import {type Credentials, loginSchema, registerSchema} from './auth.schemas.js';
import {AuthService} from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly signIn: SignInService
  ) {}

  @Public()
  @Post('register')
  async register(@Body({schema: registerSchema}) credentials: Credentials): Promise<UserResponse> {
    const user = await this.auth.register(credentials);
    await this.signIn.signIn(user.id);
    return toUserResponse(user);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body({schema: loginSchema}) credentials: Credentials): Promise<UserResponse> {
    const user = await this.auth.authenticate(credentials);
    await this.signIn.signIn(user.id);
    return toUserResponse(user);
  }

  /** Deletes the session and clears its cookie; also 204 when there was no session. */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(): Promise<void> {
    await this.signIn.signOut();
  }

  @Get('me')
  me(@CurrentUser() user: User): UserResponse {
    return toUserResponse(user);
  }
}
