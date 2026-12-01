import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CONFIGURACION_REPOSITORY } from '../../domain/ports/configuracion-repository.port';
import type { ConfiguracionRepositoryPort } from '../../domain/ports/configuracion-repository.port';

export interface CambiarCorreoInput {
  usuarioId: number;
  nuevoCorreo: string;
  confirmarCorreo: string;
}

@Injectable()
export class CambiarCorreoUseCase {
  constructor(
    @Inject(CONFIGURACION_REPOSITORY)
    private readonly repositorio: ConfiguracionRepositoryPort,
  ) {}

  async execute({ usuarioId, nuevoCorreo, confirmarCorreo }: CambiarCorreoInput) {
    const correo = nuevoCorreo.trim().toLowerCase();

    if (correo !== confirmarCorreo.trim().toLowerCase()) {
      throw new BadRequestException('Los correos no coinciden');
    }

    const cuenta = await this.repositorio.buscarCuenta(usuarioId);

    if (!cuenta) {
      throw new NotFoundException('No se encontró la cuenta del usuario');
    }

    if (correo === cuenta.correo.toLowerCase()) {
      throw new BadRequestException('El correo nuevo es igual al actual');
    }

    const idExistente = await this.repositorio.buscarIdPorCorreo(correo);

    if (idExistente !== null) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico',
      );
    }

    await this.repositorio.actualizarCorreo(usuarioId, correo);

    return {
      nombre: cuenta.nombre,
      apellido: cuenta.apellido,
      nombreCompleto: `${cuenta.nombre} ${cuenta.apellido}`.trim(),
      correo,
    };
  }
}
