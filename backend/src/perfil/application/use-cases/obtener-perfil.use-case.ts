import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { Perfil } from '../../domain/entities/perfil';
import { PERFIL_REPOSITORY } from '../../domain/ports/perfil-repository.port';
import type { PerfilRepositoryPort } from '../../domain/ports/perfil-repository.port';

@Injectable()
export class ObtenerPerfilUseCase {
  constructor(
    @Inject(PERFIL_REPOSITORY)
    private readonly perfilRepository: PerfilRepositoryPort,
  ) {}

  async execute(usuarioId: number): Promise<Perfil['props']> {
    const perfil = await this.perfilRepository.buscarPorId(usuarioId);

    if (!perfil) {
      throw new NotFoundException('No se encontró el perfil del usuario');
    }

    return perfil.props;
  }
}
