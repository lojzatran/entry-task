import {CurrentUser, Public, SignInService} from '@nestjs/authentication';
import {Body, Controller, Get, HttpCode, HttpStatus, Post} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import {ApiProblemResponse} from '../openapi/openapi.js';
import type {User} from '../users/user.entity.js';
import {toUserResponse, type UserResponse, userResponseSchema} from '../users/user.response.js';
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
  @ApiCreatedResponse({
    description: 'Registered and signed in.',
    standardSchema: userResponseSchema,
  })
  @ApiProblemResponse(400, 'Invalid username or password.')
  @ApiProblemResponse(409, 'The username is taken.')
  async register(@Body({schema: registerSchema}) credentials: Credentials): Promise<UserResponse> {
    const user = await this.auth.register(credentials);
    await this.signIn.signIn(user.id);
    return toUserResponse(user);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({description: 'Signed in.', standardSchema: userResponseSchema})
  @ApiProblemResponse(400, 'The body is malformed.')
  @ApiProblemResponse(401, 'Wrong username or password.')
  async login(@Body({schema: loginSchema}) credentials: Credentials): Promise<UserResponse> {
    const user = await this.auth.authenticate(credentials);
    await this.signIn.signIn(user.id);
    return toUserResponse(user);
  }

  /** Deletes the session and clears its cookie; also 204 when there was no session. */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({description: 'Signed out.'})
  async logout(): Promise<void> {
    await this.signIn.signOut();
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOkResponse({description: 'The signed-in user.', standardSchema: userResponseSchema})
  @ApiProblemResponse(401, 'Not signed in.')
  me(@CurrentUser() user: User): UserResponse {
    return toUserResponse(user);
  }
}
