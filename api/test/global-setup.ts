import 'reflect-metadata';
import { createConnection } from 'mysql2/promise';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { connectionSecurity, databaseOptions } from '../src/database/database-options';

/** 테스트용 DB를 새로 만들고 마이그레이션을 적용합니다. */
export default async function setup(project: TestProject): Promise<void> {
  Object.assign(process.env, project.config.env);
  const name = process.env.DB_NAME ?? '';
  // DB를 지우고 다시 만들므로 이름이 _test로 끝나는 DB에서만 실행합니다.
  if (!/^\w+_test$/.test(name)) throw new Error(`테스트용 DB가 아닙니다: ${name}`);

  const connection = await createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    ...connectionSecurity(process.env.DB_HOST),
  });
  await connection.query(`DROP DATABASE IF EXISTS \`${name}\``);
  await connection.query(`CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4`);
  await connection.end();

  const dataSource = await new DataSource(databaseOptions()).initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
}
