import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { compare, hash } from 'bcryptjs';

import { PERFIL_REPOSITORY } from '../../domain/ports/perfil-repository.port';
import type { PerfilRepositoryPort } from '../../domain/ports/perfil-repository.port';

export interface CambiarPasswordInput {
  usuarioId: number;
  passwordActual: string;
  passwordNueva: string;
}

@Injectable()
export class CambiarPasswordUseCase {
  constructor(
    @Inject(PERFIL_REPOSITORY)
    private readonly perfilRepository: PerfilRepositoryPort,
  ) {}

  async execute({
    usuarioId,
    passwordActual,
    passwordNueva,
  }: CambiarPasswordInput): Promise<{ message: string }> {
    const passwordHash =
      await this.perfilRepository.buscarPasswordHash(usuarioId);

    if (!passwordHash) {
      throw new NotFoundException('No se encontró el perfil del usuario');
    }

    const coincide = await compare(passwordActual, passwordHash);

    if (!coincide) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }

    if (passwordActual === passwordNueva) {
      throw new BadRequestException(
        'La contraseña nueva debe ser distinta a la actual',
      );
    }

    await this.perfilRepository.actualizarPassword(
      usuarioId,
      await hash(passwordNueva, 10),
    );

    return { message: 'Contraseña actualizada correctamente' };
  }
}
