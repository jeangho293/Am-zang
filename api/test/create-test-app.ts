import type { INestApplication, Type } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { type GoogleProfile, GoogleTokenVerifier } from '../src/auth/google-token.verifier';
import { configureApp } from '../src/configure-app';

/** Google 대신 `profiles`의 키를 로그인 토큰으로 받아들이는 테스트용 서버입니다. */
export async function createTestApp(
  profiles: Record<string, GoogleProfile>,
  controllers: Type[] = [],
): Promise<INestApplication> {
  const module = await Test.createTestingModule({ imports: [AppModule], controllers })
    .overrideProvider(GoogleTokenVerifier)
    .useValue({
      verify: async (credential: string) => {
        const profile = profiles[credential];
        if (!profile) throw new UnauthorizedException();
        return profile;
      },
    })
    .compile();
  const app = module.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}
