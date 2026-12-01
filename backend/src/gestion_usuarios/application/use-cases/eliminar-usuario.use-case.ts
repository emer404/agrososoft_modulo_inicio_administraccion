import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GESTION_USUARIOS_REPOSITORY } from '../../domain/ports/gestion-usuarios-repository.port';
import type { GestionUsuariosRepositoryPort } from '../../domain/ports/gestion-usuarios-repository.port';

@Injectable()
export class EliminarUsuarioUseCase {
  constructor(
    @Inject(GESTION_USUARIOS_REPOSITORY)
    private readonly repositorio: GestionUsuariosRepositoryPort,
  ) {}

  async execute(id: number, usuarioActualId: number) {
    if (id === usuarioActualId) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta');
    }

    if (!(await this.repositorio.buscarPorId(id))) {
      throw new NotFoundException('No se encontró el usuario');
    }

    await this.repositorio.eliminar(id);

    return { message: 'Usuario eliminado correctamente' };
  }
}
