import type {DataSourceOptions} from 'typeorm';
import {Todo} from '../todos/todo.entity.js';
import {User} from '../users/user.entity.js';
import {InitialSchema1797345392979} from './migrations/1797345392979-InitialSchema.js';
import {CreateSessionTable1797345392980} from './migrations/1797345392980-CreateSessionTable.js';

/**
 * Shared by the Nest app and the TypeORM CLI. Migrations are listed as classes, not globbed,
 * so they resolve the same way in tests, `nest build` output and the production image.
 */
export function typeOrmOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities: [User, Todo],
    migrations: [InitialSchema1797345392979, CreateSessionTable1797345392980],
    migrationsRun: true,
    synchronize: false,
  };
}
