import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { randomBytes } from 'crypto';

import { dividirNombreCompleto } from '../../domain/nombre-completo';
import { GESTION_USUARIOS_REPOSITORY } from '../../domain/ports/gestion-usuarios-repository.port';
import type { GestionUsuariosRepositoryPort } from '../../domain/ports/gestion-usuarios-repository.port';

export interface AgregarUsuarioInput {
  nombreCompleto: string;
  correo: string;
  rolId: number;
  estado?: string;
}

@Injectable()
export class AgregarUsuarioUseCase {
  constructor(
    @Inject(GESTION_USUARIOS_REPOSITORY)
    private readonly repositorio: GestionUsuariosRepositoryPort,
  ) {}

  async execute(entrada: AgregarUsuarioInput) {
    const correo = entrada.correo.trim().toLowerCase();

    if (await this.repositorio.existeCorreo(correo)) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico',
      );
    }

    if (!(await this.repositorio.existeRol(entrada.rolId))) {
      throw new BadRequestException('El rol indicado no existe');
    }

    const { nombre, apellido } = dividirNombreCompleto(entrada.nombreCompleto);

    const id = await this.repositorio.crear({
      nombre,
      apellido,
      correo,
      telefono: '-',
      passwordHash: await hash(randomBytes(24).toString('hex'), 10),
      rolId: entrada.rolId,
      estado: entrada.estado ?? 'ACTIVO',
    });

    const usuario = await this.repositorio.buscarPorId(id);

    return usuario?.props;
  }
}
