import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { GoogleProfile } from '../auth/google-token.verifier';
import { type Env, parseAdminEmails } from '../config/env';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  private readonly adminEmails: string[];

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    config: ConfigService<Env, true>,
  ) {
    this.adminEmails = parseAdminEmails(config.get('ADMIN_EMAILS', { infer: true }));
  }

  findById(id: number): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  /** 처음이면 가입시키고, 로그인할 때마다 이메일과 역할을 최신 값으로 맞춥니다. */
  async signIn(profile: GoogleProfile): Promise<User> {
    const role = this.adminEmails.includes(profile.email.toLowerCase()) ? 'admin' : 'user';
    const nickname = [...(profile.name?.trim() || '클라이머')].slice(0, 30).join('');

    // 첫 로그인 요청이 동시에 두 번 와도 한 명만 생기도록 중복은 무시합니다.
    await this.users
      .createQueryBuilder()
      .insert()
      .values({ googleId: profile.googleId, email: profile.email, nickname, role })
      .orIgnore()
      .updateEntity(false)
      .execute();

    const user = await this.users.findOneByOrFail({ googleId: profile.googleId });
    if (user.email === profile.email && user.role === role) return user;
    return this.users.save({ ...user, email: profile.email, role });
  }
}
