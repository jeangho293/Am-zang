import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IsNotEmpty, IsString } from 'class-validator';
import type { Response } from 'express';
import type { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { CurrentUser, Public } from './auth.decorators';
import { GoogleTokenVerifier } from './google-token.verifier';
import { SESSION_COOKIE, SESSION_SECONDS, sessionCookieOptions } from './session-cookie';

class GoogleSignInDto {
  @IsString()
  @IsNotEmpty()
  credential: string;
}

const toMe = ({ id, email, nickname, role }: User) => ({ id, email, nickname, role });

@Controller('auth')
export class AuthController {
  constructor(
    private readonly google: GoogleTokenVerifier,
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  @Public()
  @Post('google')
  @HttpCode(200)
  async signIn(@Body() body: GoogleSignInDto, @Res({ passthrough: true }) response: Response) {
    const user = await this.users.signIn(await this.google.verify(body.credential));
    const token = await this.jwt.signAsync({ sub: String(user.id) });
    response.cookie(SESSION_COOKIE, token, {
      ...sessionCookieOptions(),
      maxAge: SESSION_SECONDS * 1000,
    });
    return toMe(user);
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  signOut(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return toMe(user);
  }
}
