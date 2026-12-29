import { plainToInstance, Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, Min, MinLength, validateSync } from 'class-validator';

export class Env {
  @Transform(({ value }) => Number(value ?? 3000), { toClassOnly: true })
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_ID: string;

  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  @IsString()
  ADMIN_EMAILS: string = '';
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const env = plainToInstance(Env, raw, { exposeDefaultValues: true });
  const errors = validateSync(env);
  if (errors.length > 0) {
    // 값은 비밀일 수 있으므로 이름만 알립니다.
    throw new Error(`환경 변수를 확인하세요: ${errors.map((e) => e.property).join(', ')}`);
  }
  return env;
}

export function parseAdminEmails(value: string): string[] {
  return value
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
