import {Injectable} from '@nestjs/common';
import type {EntityManager} from 'typeorm';
import {AppConfig} from '../config/app-config.js';
import {User} from '../users/user.entity.js';
import {formatTodoKey} from './todo-key.js';

@Injectable()
export class TodoKeyGenerator {
  constructor(private readonly config: AppConfig) {}

  /**
   * Takes the user's next key and advances their counter, inside the caller's transaction, so a
   * rolled-back create gives its number back. The increment is done here, not in SQL, so the key
   * is visibly made by the application. Two creates of one user at the same moment can read the
   * same counter; the unique (user_id, key) constraint then fails the second one with a 500.
   */
  async next(manager: EntityManager, userId: string): Promise<string> {
    const user = await manager.findOneByOrFail(User, {id: userId});
    const n = user.todoSequence + 1;
    const key = formatTodoKey(this.config.todoKey.prefix, this.config.todoKey.digits, n);
    await manager.update(User, {id: userId}, {todoSequence: n});
    return key;
  }
}
