import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'bcryptjs';

import { Usuario } from '../../domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';

export interface RestablecerPasswordInput {
  resetToken: string;
  nuevaPassword: string;
}

/** Marca del token que autoriza el cambio de contraseña tras verificar el código. */
export const PROPOSITO_RESET_PASSWORD = 'RESET_PASSWORD';

interface ResetTokenPayload {
  sub?: number;
  purpose?: string;
}

const MENSAJE_TOKEN_INVALIDO =
  'El enlace de recuperación es inválido o expiró. Vuelve a solicitar el código.';

/**
 * Cambia la contraseña de un usuario a partir del token temporal que emite
 * POST /email-codes/verificar tras validar un código de tipo RECUPERACION.
 *
 * No se acepta el correo como prueba de identidad: sin un token firmado
 * cualquiera podría cambiar la contraseña de otra cuenta.
 */
@Injectable()
export class RestablecerPasswordUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
    private readonly jwtService: JwtService,
  ) {}

  async execute({
    resetToken,
    nuevaPassword,
  }: RestablecerPasswordInput): Promise<{ message: string }> {
    let payload: ResetTokenPayload;

    try {
      payload =
        await this.jwtService.verifyAsync<ResetTokenPayload>(resetToken);
    } catch {
      throw new BadRequestException(MENSAJE_TOKEN_INVALIDO);
    }

    if (payload.purpose !== PROPOSITO_RESET_PASSWORD || !payload.sub) {
      throw new BadRequestException(MENSAJE_TOKEN_INVALIDO);
    }

    const usuario = await this.usuarioRepository.buscarPorId(payload.sub);

    if (!usuario) {
      throw new BadRequestException(MENSAJE_TOKEN_INVALIDO);
    }

    const passwordHash = await hash(nuevaPassword, 10);

    await this.usuarioRepository.guardar(
      new Usuario({
        ...usuario.props,
        passwordHash,
        updatedAt: new Date(),
      }),
    );

    return { message: 'Contraseña actualizada correctamente' };
  }
}
