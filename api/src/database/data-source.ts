import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database-options';

// TypeORM 명령줄 도구가 읽는 파일입니다. 서버는 AppModule에서 연결합니다.
if (existsSync('.env')) process.loadEnvFile('.env');

export default new DataSource(databaseOptions());
