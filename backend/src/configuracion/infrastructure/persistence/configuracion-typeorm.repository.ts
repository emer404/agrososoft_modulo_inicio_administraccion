import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { UsuarioOrmEntity } from '../../../usuarios/infrastructure/persistence/usuario.orm-entity';
import {
  ConfiguracionRepositoryPort,
  DatosCuenta,
} from '../../domain/ports/configuracion-repository.port';

@Injectable()
export class ConfiguracionTypeOrmRepository
  implements ConfiguracionRepositoryPort
{
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly usuarios: Repository<UsuarioOrmEntity>,
  ) {}

  async buscarCuenta(id: number): Promise<DatosCuenta | null> {
    const usuario = await this.usuarios.findOne({ where: { id } });

    if (!usuario) return null;

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
    };
  }

  async buscarIdPorCorreo(correo: string): Promise<number | null> {
    const usuario = await this.usuarios.findOne({
      where: { correo },
      select: { id: true },
      withDeleted: true,
    });

    return usuario?.id ?? null;
  }

  async actualizarNombre(
    id: number,
    nombre: string,
    apellido: string,
  ): Promise<void> {
    await this.usuarios.update(id, { nombre, apellido });
  }

  async actualizarCorreo(id: number, correo: string): Promise<void> {
    await this.usuarios.update(id, { correo });
  }
}
