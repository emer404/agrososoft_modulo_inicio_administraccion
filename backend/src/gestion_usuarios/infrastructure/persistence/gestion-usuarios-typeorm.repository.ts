import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RolOrmEntity } from '../../../roles/infrastructure/persistence/rol.orm-entity';
import { UsuarioOrmEntity } from '../../../usuarios/infrastructure/persistence/usuario.orm-entity';
import {
  RolBasico,
  UsuarioGestion,
} from '../../domain/entities/usuario-gestion';
import {
  DatosEdicionUsuario,
  DatosNuevoUsuario,
  GestionUsuariosRepositoryPort,
} from '../../domain/ports/gestion-usuarios-repository.port';

@Injectable()
export class GestionUsuariosTypeOrmRepository
  implements GestionUsuariosRepositoryPort
{
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly usuarios: Repository<UsuarioOrmEntity>,
    @InjectRepository(RolOrmEntity)
    private readonly roles: Repository<RolOrmEntity>,
  ) {}

  async listar(): Promise<UsuarioGestion[]> {
    const usuarios = await this.usuarios.find({ order: { id: 'ASC' } });
    const nombresRol = await this.nombresDeRoles();

    return usuarios.map((usuario) => this.aDominio(usuario, nombresRol));
  }

  async buscarPorId(id: number): Promise<UsuarioGestion | null> {
    const usuario = await this.usuarios.findOne({ where: { id } });

    if (!usuario) return null;

    return this.aDominio(usuario, await this.nombresDeRoles());
  }

  async existeCorreo(correo: string): Promise<boolean> {
    return this.usuarios.exists({ where: { correo } });
  }

  async crear(datos: DatosNuevoUsuario): Promise<number> {
    const usuario = await this.usuarios.save(
      this.usuarios.create({
        ...datos,
        identificacion: 'PENDIENTE',
        idFicha: 'PENDIENTE',
        programaFormacionId: 0,
        emailVerifiedAt: new Date(),
        lastLoginAt: null,
        avatarUrl: null,
      }),
    );

    return usuario.id;
  }

  async actualizar(id: number, datos: DatosEdicionUsuario): Promise<void> {
    await this.usuarios.update(id, datos);
  }

  async cambiarEstado(id: number, estado: string): Promise<void> {
    await this.usuarios.update(id, { estado });
  }

  async eliminar(id: number): Promise<void> {
    await this.usuarios.softDelete(id);
  }

  async listarRoles(): Promise<RolBasico[]> {
    const roles = await this.roles.find({ order: { id: 'ASC' } });

    return roles.map((rol) => ({ id: rol.id, nombre: rol.nombre }));
  }

  async existeRol(id: number): Promise<boolean> {
    return this.roles.exists({ where: { id } });
  }

  private async nombresDeRoles(): Promise<Map<number, string>> {
    const roles = await this.roles.find();

    return new Map(roles.map((rol) => [rol.id, rol.nombre]));
  }

  private aDominio(
    usuario: UsuarioOrmEntity,
    nombresRol: Map<number, string>,
  ): UsuarioGestion {
    return new UsuarioGestion({
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      nombreCompleto: `${usuario.nombre} ${usuario.apellido}`.trim(),
      correo: usuario.correo,
      telefono: usuario.telefono,
      rolId: usuario.rolId,
      rol: nombresRol.get(usuario.rolId) ?? '',
      estado: usuario.estado,
      creadoEn: usuario.created_at,
    });
  }
}
