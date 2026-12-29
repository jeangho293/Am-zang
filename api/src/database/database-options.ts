import type { DataSourceOptions } from 'typeorm';
import { GymGrade } from '../gyms/gym-grade.entity';
import { GymHours } from '../gyms/gym-hours.entity';
import { GymPrice } from '../gyms/gym-price.entity';
import { Gym } from '../gyms/gym.entity';
import { User } from '../users/user.entity';
import { Climb } from '../visits/climb.entity';
import { Visit } from '../visits/visit.entity';
import { CreateGymsAndVisits1798504900000 } from './migrations/1798504900000-create-gyms-and-visits';
import { CreateUsers1798504200000 } from './migrations/1798504200000-create-users';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`환경 변수를 확인하세요: ${name}`);
  return value;
}

/**
 * 내 컴퓨터의 MySQL에는 암호화 없이 접속하므로 서버 공개 키를 받아 쓰도록 허용합니다.
 * 다른 호스트에서는 중간에서 키를 바꿔치기할 수 있어 허용하지 않습니다. 배포할 때 TLS를 설정하세요.
 */
export function connectionSecurity(host: string | undefined) {
  return { allowPublicKeyRetrieval: host === '127.0.0.1' || host === 'localhost' };
}

/** 서버, 마이그레이션 명령, 테스트가 함께 쓰는 DB 설정. 표를 추가하면 두 목록에 넣습니다. */
export function databaseOptions(): DataSourceOptions {
  return {
    type: 'mysql',
    host: required('DB_HOST'),
    port: Number(required('DB_PORT')),
    username: required('DB_USERNAME'),
    password: required('DB_PASSWORD'),
    database: required('DB_NAME'),
    charset: 'utf8mb4',
    timezone: 'Z',
    // 날짜만 있는 값은 글자 그대로 받아 서버 시간대 때문에 하루가 밀리지 않게 합니다.
    dateStrings: ['DATE'],
    extra: connectionSecurity(process.env.DB_HOST),
    entities: [User, Gym, GymHours, GymPrice, GymGrade, Visit, Climb],
    migrations: [CreateUsers1798504200000, CreateGymsAndVisits1798504900000],
    // 표는 마이그레이션으로만 바꿉니다. 켜면 기존 기록이 지워질 수 있습니다.
    synchronize: false,
    migrationsRun: false,
  };
}
