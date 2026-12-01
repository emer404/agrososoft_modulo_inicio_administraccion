import { Inject, Injectable } from '@nestjs/common';

import { GESTION_USUARIOS_REPOSITORY } from '../../domain/ports/gestion-usuarios-repository.port';
import type { GestionUsuariosRepositoryPort } from '../../domain/ports/gestion-usuarios-repository.port';

@Injectable()
export class ListarUsuariosUseCase {
  constructor(
    @Inject(GESTION_USUARIOS_REPOSITORY)
    private readonly repositorio: GestionUsuariosRepositoryPort,
  ) {}

  async execute() {
    const usuarios = await this.repositorio.listar();

    return usuarios.map((usuario) => usuario.props);
  }

  listarRoles() {
    return this.repositorio.listarRoles();
  }
}
