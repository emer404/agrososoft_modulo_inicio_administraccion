import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { CONFIGURACION_REPOSITORY } from '../../domain/ports/configuracion-repository.port';
import type { ConfiguracionRepositoryPort } from '../../domain/ports/configuracion-repository.port';

export interface CambiarNombreInput {
  usuarioId: number;
  nombreUsuario: string;
}

@Injectable()
export class CambiarNombreUseCase {
  constructor(
    @Inject(CONFIGURACION_REPOSITORY)
    private readonly repositorio: ConfiguracionRepositoryPort,
  ) {}

  async execute({ usuarioId, nombreUsuario }: CambiarNombreInput) {
    const cuenta = await this.repositorio.buscarCuenta(usuarioId);

    if (!cuenta) {
      throw new NotFoundException('No se encontró la cuenta del usuario');
    }

    const palabras = nombreUsuario.trim().split(/\s+/);
    const nombre = palabras[0];
    const apellido = palabras.slice(1).join(' ') || cuenta.apellido;

    await this.repositorio.actualizarNombre(usuarioId, nombre, apellido);

    return {
      nombre,
      apellido,
      nombreCompleto: `${nombre} ${apellido}`.trim(),
      correo: cuenta.correo,
    };
  }
}
