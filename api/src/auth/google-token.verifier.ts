import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import type { Env } from '../config/env';

export interface GoogleProfile {
  googleId: string;
  email: string;
  name?: string;
}

@Injectable()
export class GoogleTokenVerifier {
  private readonly client = new OAuth2Client();
  private readonly clientId: string;

  constructor(config: ConfigService<Env, true>) {
    this.clientId = config.get('GOOGLE_CLIENT_ID', { infer: true });
  }

  async verify(credential: string): Promise<GoogleProfile> {
    const ticket = await this.client
      .verifyIdToken({ idToken: credential, audience: this.clientId })
      .catch(() => null);
    const payload = ticket?.getPayload();
    // 이메일로 관리자를 정하므로 Google이 확인한 이메일만 받습니다.
    if (!payload?.email || !payload.email_verified) {
      throw new UnauthorizedException('Google 로그인을 확인하지 못했습니다.');
    }
    return { googleId: payload.sub, email: payload.email, name: payload.name };
  }
}
