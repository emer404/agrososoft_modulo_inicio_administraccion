import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { Request } from 'express';
import { ROL_REPOSITORY } from '../../roles/domain/ports/rol-repository.port';
import type { RolRepository } from '../../roles/domain/ports/rol-repository.port';
import { IS_PUBLIC_KEY } from './public.decorator';
import { ROLES_KEY } from './roles.decorator';
import type { JwtPayload } from './jwt-payload';

/**
 * Guard global de autorización por rol.
 * Se ejecuta después de JwtAuthGuard y solo actúa en endpoints con @Roles(...).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepository: RolRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const rolesRequeridos = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!rolesRequeridos?.length) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    if (!request.user) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    const rol = await this.rolRepository.findById(request.user.rolId);

    if (!rol || rol.deletedAt || rol.estado !== 'ACTIVO') {
      throw new ForbiddenException('El rol del usuario no está activo');
    }

    const permitido = rolesRequeridos.some(
      (nombre) =>
        nombre.trim().toUpperCase() === rol.nombre.trim().toUpperCase(),
    );

    if (!permitido) {
      throw new ForbiddenException(
        'No tienes el rol necesario para realizar esta acción',
      );
    }

    return true;
  }
}
