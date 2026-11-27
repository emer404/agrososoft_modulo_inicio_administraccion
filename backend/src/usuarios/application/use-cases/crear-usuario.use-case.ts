import {
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { hash } from 'bcryptjs';

import { Usuario } from '../../domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';

export interface CrearUsuarioInput {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  identificacion?: string;
  idFicha?: string;
  programaFormacionId?: number;
  telefono?: string;
}

export interface CrearUsuarioOutput {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
}

/** Rol por defecto para las cuentas creadas desde el formulario público. */
const ROL_POR_DEFECTO = Number(process.env.DEFAULT_ROL_ID ?? 2);

@Injectable()
export class CrearUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
  ) {}

  async execute(input: CrearUsuarioInput): Promise<CrearUsuarioOutput> {
    const correo = input.correo.trim().toLowerCase();

    const existente = await this.usuarioRepository.buscarPorCorreo(correo);

    if (existente) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico',
      );
    }

    const passwordHash = await hash(input.password, 10);

    const usuario = new Usuario({
      id: 0,
      nombre: input.nombre.trim(),
      apellido: input.apellido.trim(),
      // Datos de perfil opcionales: la tabla exige valores no nulos.
      identificacion: input.identificacion?.trim() || 'PENDIENTE',
      idFicha: input.idFicha?.trim() || 'PENDIENTE',
      programaFormacionId: input.programaFormacionId ?? 0,
      telefono: input.telefono?.trim() || '-',
      correo,
      passwordHash,
      emailVerifiedAt: null,
      estado: 'ACTIVO',
      lastLoginAt: null,
      avatarUrl: null,
      rolId: ROL_POR_DEFECTO,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });

    const guardado = await this.usuarioRepository.guardar(usuario);

    return {
      id: guardado.props.id,
      nombre: guardado.props.nombre,
      apellido: guardado.props.apellido,
      correo: guardado.props.correo,
      rolId: guardado.props.rolId,
    };
  }
}
