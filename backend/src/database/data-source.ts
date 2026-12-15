import {DataSource} from 'typeorm';
import {typeOrmOptions} from './typeorm-options.js';

// Entry point for the TypeORM CLI (`npm run migration:generate`), not used by the app.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run TypeORM CLI commands');
}

export default new DataSource(typeOrmOptions(databaseUrl));
