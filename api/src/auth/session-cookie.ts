import type { CookieOptions } from 'express';

export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

/** 스크립트가 읽지 못하고 다른 사이트의 요청에는 실리지 않는 쿠키입니다. */
export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api',
  };
}
