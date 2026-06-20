import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import { AuthenticationFailedError } from '../../../application/authentication-failed.error.js';
import type { LoginCommand } from '../../../application/ports/in/login.port.js';
import type {
  CreateSession,
  Logout,
  RefreshSession,
  SessionResult
} from '../../../application/ports/in/session.port.js';

export const LOGIN_PORT = Symbol('LOGIN_PORT');
export const REFRESH_SESSION_PORT = Symbol('REFRESH_SESSION_PORT');
export const LOGOUT_PORT = Symbol('LOGOUT_PORT');
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
const refreshSchema = z.object({ refreshToken: z.string().min(1) });

@Controller('api/admin/auth')
export class AuthController {
  constructor(
    @Inject(LOGIN_PORT) private readonly loginUseCase: CreateSession,
    @Inject(REFRESH_SESSION_PORT) private readonly refreshSession: RefreshSession,
    @Inject(LOGOUT_PORT) private readonly logoutSession: Logout
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: unknown): Promise<SessionResult> {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: {
          code: 'invalid_request',
          message: 'Email and password are required'
        }
      });
    }

    const command: LoginCommand = parsed.data;
    try {
      return await this.loginUseCase.execute(command);
    } catch (error) {
      if (error instanceof AuthenticationFailedError) {
        throw new UnauthorizedException({
          error: {
            code: 'authentication_failed',
            message: 'Invalid email or password'
          }
        });
      }

      throw error;
    }
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() body: unknown): Promise<SessionResult> {
    const parsed = refreshSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_request', message: 'Refresh token is required' }
      });
    }

    try {
      return await this.refreshSession.execute(parsed.data);
    } catch (error) {
      if (error instanceof AuthenticationFailedError) {
        throw new UnauthorizedException({
          error: { code: 'authentication_failed', message: 'Session is invalid' }
        });
      }
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Body() body: unknown): Promise<void> {
    const parsed = refreshSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_request', message: 'Refresh token is required' }
      });
    }
    await this.logoutSession.execute(parsed.data);
  }
}
