import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { dividirNombreCompleto } from '../../domain/nombre-completo';
import { GESTION_USUARIOS_REPOSITORY } from '../../domain/ports/gestion-usuarios-repository.port';
import type { GestionUsuariosRepositoryPort } from '../../domain/ports/gestion-usuarios-repository.port';

export interface EditarUsuarioInput {
  id: number;
  nombreCompleto: string;
  telefono?: string;
  rolId: number;
}

@Injectable()
export class EditarUsuarioUseCase {
  constructor(
    @Inject(GESTION_USUARIOS_REPOSITORY)
    private readonly repositorio: GestionUsuariosRepositoryPort,
  ) {}

  async execute({ id, nombreCompleto, telefono, rolId }: EditarUsuarioInput) {
    const existente = await this.repositorio.buscarPorId(id);

    if (!existente) {
      throw new NotFoundException('No se encontró el usuario');
    }

    if (!(await this.repositorio.existeRol(rolId))) {
      throw new BadRequestException('El rol indicado no existe');
    }

    const { nombre, apellido } = dividirNombreCompleto(nombreCompleto);

    await this.repositorio.actualizar(id, {
      nombre,
      apellido,
      telefono: telefono?.trim() || existente.props.telefono,
      rolId,
    });

    const usuario = await this.repositorio.buscarPorId(id);

    return usuario?.props;
  }
}
