import { describe, expect, it } from 'vitest';
import { parseAdminEmails, validateEnv } from './env';

const valid = { GOOGLE_CLIENT_ID: 'client', JWT_SECRET: 'x'.repeat(32) };

describe('validateEnv', () => {
  it('기본값을 채운다', () => {
    expect(validateEnv(valid)).toMatchObject({ PORT: 3000, ADMIN_EMAILS: '' });
  });

  it('짧은 비밀값은 거절하고, 오류에 값을 드러내지 않는다', () => {
    const run = () => validateEnv({ ...valid, JWT_SECRET: 'short-secret' });
    expect(run).toThrow(/JWT_SECRET/);
    expect(run).not.toThrow(/short-secret/);
  });

  it('필수값이 없으면 거절한다', () => {
    expect(() => validateEnv({ ...valid, GOOGLE_CLIENT_ID: undefined })).toThrow(
      /GOOGLE_CLIENT_ID/,
    );
  });
});

describe('parseAdminEmails', () => {
  it('공백과 대소문자를 정리한다', () => {
    expect(parseAdminEmails(' A@x.com, ,b@x.com')).toEqual(['a@x.com', 'b@x.com']);
  });
});
