import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import type { Request } from 'express';
import { AUTH_COOKIE_NAME } from './auth-cookie';
import { IS_PUBLIC_KEY } from './public.decorator';
import type { JwtPayload } from './jwt-payload';

/**
 * Guard global de autenticación.
 * Todo endpoint exige la cookie HttpOnly de sesión salvo los marcados con @Public().
 * Se acepta `Authorization: Bearer <token>` como respaldo para Postman/curl.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    const [type, bearerToken] = request.headers.authorization?.split(' ') ?? [];
    const cookieToken = request.cookies?.[AUTH_COOKIE_NAME] as unknown;
    const token =
      typeof cookieToken === 'string'
        ? cookieToken
        : type === 'Bearer'
          ? bearerToken
          : undefined;

    if (!token) {
      throw new UnauthorizedException('Token de acceso no proporcionado');
    }

    try {
      request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Token de acceso inválido o expirado');
    }

    return true;
  }
}
