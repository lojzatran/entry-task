import type {DataSourceOptions} from 'typeorm';
import {Session} from '../auth/session.entity.js';
import {Todo} from '../todos/todo.entity.js';
import {User} from '../users/user.entity.js';
import {InitialSchema1797369877425} from './migrations/1797369877425-InitialSchema.js';
import {CreateSessions1797409777726} from './migrations/1797409777726-CreateSessions.js';

/**
 * Shared by the Nest app and the TypeORM CLI. Migrations are listed as classes, not globbed,
 * so they resolve the same way in tests, `nest build` output and the production image.
 */
export function typeOrmOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities: [User, Todo, Session],
    migrations: [InitialSchema1797369877425, CreateSessions1797409777726],
    migrationsRun: true,
    synchronize: false,
  };
}
