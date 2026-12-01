import { Inject, Injectable } from '@nestjs/common';

import { PERFIL_REPOSITORY } from '../../domain/ports/perfil-repository.port';
import type { PerfilRepositoryPort } from '../../domain/ports/perfil-repository.port';
import { ObtenerPerfilUseCase } from './obtener-perfil.use-case';

export interface EditarPerfilInput {
  usuarioId: number;
  nombre: string;
  apellido: string;
  telefono: string;
}

@Injectable()
export class EditarPerfilUseCase {
  constructor(
    @Inject(PERFIL_REPOSITORY)
    private readonly perfilRepository: PerfilRepositoryPort,
    private readonly obtenerPerfil: ObtenerPerfilUseCase,
  ) {}

  async execute({ usuarioId, nombre, apellido, telefono }: EditarPerfilInput) {
    await this.obtenerPerfil.execute(usuarioId);

    await this.perfilRepository.actualizarDatos(usuarioId, {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
    });

    return this.obtenerPerfil.execute(usuarioId);
  }
}
