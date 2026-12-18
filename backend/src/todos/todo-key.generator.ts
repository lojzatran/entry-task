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
   * is visibly made by the application. The user's row is read FOR UPDATE: a second create of the
   * same user waits until the first commits and then reads its counter, so both get a key.
   */
  async next(manager: EntityManager, userId: string): Promise<string> {
    const user = await manager.findOneOrFail(User, {
      where: {id: userId},
      lock: {mode: 'pessimistic_write'},
    });
    const n = user.todoSequence + 1;
    const key = formatTodoKey(this.config.todoKey.prefix, this.config.todoKey.digits, n);
    await manager.update(User, {id: userId}, {todoSequence: n});
    return key;
  }
}
