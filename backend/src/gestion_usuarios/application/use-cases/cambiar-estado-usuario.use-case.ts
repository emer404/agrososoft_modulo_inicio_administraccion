import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GESTION_USUARIOS_REPOSITORY } from '../../domain/ports/gestion-usuarios-repository.port';
import type { GestionUsuariosRepositoryPort } from '../../domain/ports/gestion-usuarios-repository.port';

export interface CambiarEstadoUsuarioInput {
  id: number;
  estado: string;
  usuarioActualId: number;
}

@Injectable()
export class CambiarEstadoUsuarioUseCase {
  constructor(
    @Inject(GESTION_USUARIOS_REPOSITORY)
    private readonly repositorio: GestionUsuariosRepositoryPort,
  ) {}

  async execute({ id, estado, usuarioActualId }: CambiarEstadoUsuarioInput) {
    if (id === usuarioActualId && estado !== 'ACTIVO') {
      throw new BadRequestException('No puedes desactivar tu propia cuenta');
    }

    if (!(await this.repositorio.buscarPorId(id))) {
      throw new NotFoundException('No se encontró el usuario');
    }

    await this.repositorio.cambiarEstado(id, estado);

    const usuario = await this.repositorio.buscarPorId(id);

    return usuario?.props;
  }
}
