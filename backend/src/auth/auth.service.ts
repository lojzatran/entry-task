import {PasswordHasher} from '@nestjs/authentication';
import {ConflictException, Injectable, UnauthorizedException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {isUniqueViolation} from '../database/postgres-errors.js';
import {User} from '../users/user.entity.js';
import type {Credentials} from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly hasher: PasswordHasher
  ) {}

  async register({username, password}: Credentials): Promise<User> {
    const user = this.users.create({username, passwordHash: await this.hasher.hash(password)});
    try {
      await this.users.insert(user);
      return user;
    } catch (error) {
      // The unique constraint catches a taken username, also when two registrations race.
      if (isUniqueViolation(error, 'uq_users_username')) {
        throw new ConflictException('This username is already taken.');
      }
      throw error;
    }
  }

  async authenticate({username, password}: Credentials): Promise<User> {
    const user = await this.users.findOneBy({username});
    // For an unknown user the hasher checks a dummy hash, so the response time is the same.
    const valid = await this.hasher.verify(password, user?.passwordHash);
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid username or password.');
    }
    return user;
  }
}
