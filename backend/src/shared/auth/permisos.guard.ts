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
import { PERMISOS_KEY } from './permisos.decorator';
import { PermisosService } from './permisos.service';
import { IS_PUBLIC_KEY } from './public.decorator';
import type { JwtPayload } from './jwt-payload';

/**
 * Guard global de autorización por permisos.
 * Solo actúa en endpoints con @Permisos(...); el rol ADMIN siempre pasa.
 */
@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permisosService: PermisosService,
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

    const permisosRequeridos = this.reflector.getAllAndOverride<string[]>(
      PERMISOS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!permisosRequeridos?.length) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    if (!request.user) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    const rol = await this.rolRepository.findById(request.user.rolId);

    const esAdmin =
      rol != null &&
      !rol.deletedAt &&
      rol.estado === 'ACTIVO' &&
      rol.nombre.trim().toUpperCase() === 'ADMIN';

    if (esAdmin) {
      return true;
    }

    const efectivos = await this.permisosService.obtenerPermisosEfectivos(
      request.user.sub,
    );

    const faltantes = permisosRequeridos.filter(
      (permiso) => !efectivos.has(permiso.trim().toLowerCase()),
    );

    if (faltantes.length > 0) {
      throw new ForbiddenException(
        `No tienes los permisos necesarios: ${faltantes.join(', ')}`,
      );
    }

    return true;
  }
}
