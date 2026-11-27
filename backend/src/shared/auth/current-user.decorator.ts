import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import type { Request } from 'express';
import type { JwtPayload } from './jwt-payload';

/**
 * Inyecta en el handler el payload del JWT ya verificado por el guard.
 * Uso: `listar(@CurrentUser() usuario: JwtPayload)`.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtPayload => {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    return request.user as JwtPayload;
  },
);
