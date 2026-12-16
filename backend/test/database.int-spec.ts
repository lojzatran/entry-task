import {DataSource} from 'typeorm';
import {typeOrmOptions} from '../src/database/typeorm-options.js';

describe('database schema', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = await new DataSource(typeOrmOptions(process.env.DATABASE_URL!)).initialize();
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  it('runs all migrations on startup', async () => {
    expect(await dataSource.showMigrations()).toBe(false);
  });

  it('matches the entities, so no migration is missing', async () => {
    const pending = await dataSource.driver.createSchemaBuilder().log();

    expect(pending.upQueries.map((query) => query.query)).toEqual([]);
  });
});
