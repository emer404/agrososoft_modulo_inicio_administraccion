import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RolOrmEntity } from '../../../roles/infrastructure/persistence/rol.orm-entity';
import { UsuarioOrmEntity } from '../../../usuarios/infrastructure/persistence/usuario.orm-entity';
import { Perfil } from '../../domain/entities/perfil';
import {
  DatosPerfil,
  PerfilRepositoryPort,
} from '../../domain/ports/perfil-repository.port';

@Injectable()
export class PerfilTypeOrmRepository implements PerfilRepositoryPort {
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly usuarios: Repository<UsuarioOrmEntity>,
    @InjectRepository(RolOrmEntity)
    private readonly roles: Repository<RolOrmEntity>,
  ) {}

  async buscarPorId(id: number): Promise<Perfil | null> {
    const usuario = await this.usuarios.findOne({ where: { id } });

    if (!usuario) return null;

    const rol = await this.roles.findOne({ where: { id: usuario.rolId } });
    const equipoEnFinca = await this.usuarios.count({
      where: { estado: 'ACTIVO' },
    });

    return new Perfil({
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      nombreCompleto: `${usuario.nombre} ${usuario.apellido}`.trim(),
      correo: usuario.correo,
      telefono: usuario.telefono,
      rol: rol?.nombre ?? '',
      avatarUrl: usuario.avatarUrl,
      equipoEnFinca,
    });
  }

  async actualizarDatos(id: number, datos: DatosPerfil): Promise<void> {
    await this.usuarios.update(id, datos);
  }

  async buscarPasswordHash(id: number): Promise<string | null> {
    const usuario = await this.usuarios.findOne({
      where: { id },
      select: { id: true, passwordHash: true },
    });

    return usuario?.passwordHash ?? null;
  }

  async actualizarPassword(id: number, passwordHash: string): Promise<void> {
    await this.usuarios.update(id, { passwordHash });
  }
}
