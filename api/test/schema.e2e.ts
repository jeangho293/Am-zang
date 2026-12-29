import { DataSource } from 'typeorm';
import { expect, it } from 'vitest';
import { databaseOptions } from '../src/database/database-options';

it('마이그레이션 결과가 엔티티와 일치한다', async () => {
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    const { upQueries } = await dataSource.driver.createSchemaBuilder().log();
    expect(upQueries.map(({ query }) => query)).toEqual([]);
  } finally {
    await dataSource.destroy();
  }
});
