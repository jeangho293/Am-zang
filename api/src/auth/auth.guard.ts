import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { UserRole } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { type AuthenticatedRequest, IS_PUBLIC, ROLES } from './auth.decorators';
import { SESSION_COOKIE } from './session-cookie';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES, targets);
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, targets);
    // 둘 다 붙은 실수에서는 역할 검사가 이깁니다.
    if (isPublic && !roles) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = await this.readUserId(request.cookies?.[SESSION_COOKIE]);
    // 역할 변경과 계정 삭제가 바로 반영되도록 매번 DB에서 읽습니다.
    const user = userId === null ? null : await this.users.findById(userId);
    if (!user) throw new UnauthorizedException('로그인이 필요합니다.');
    if (roles && !roles.includes(user.role)) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    request.user = user;
    return true;
  }

  private async readUserId(token: unknown): Promise<number | null> {
    if (typeof token !== 'string') return null;
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
      const id = Number(sub);
      return Number.isInteger(id) ? id : null;
    } catch {
      return null;
    }
  }
}
