import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';
import type { User, UserRole } from '../users/user.entity';

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

export type AuthenticatedRequest = Request & { user?: User };

/** 로그인 없이 부를 수 있는 API. 붙이지 않으면 모두 로그인이 필요합니다. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** 해당 역할만 부를 수 있는 API. 관리자 컨트롤러에는 `@Roles('admin')`을 클래스에 붙입니다. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
