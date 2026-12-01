import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RolOrmEntity } from '../roles/infrastructure/persistence/rol.orm-entity';
import { UsuarioOrmEntity } from '../usuarios/infrastructure/persistence/usuario.orm-entity';
import { AgregarUsuarioUseCase } from './application/use-cases/agregar-usuario.use-case';
import { CambiarEstadoUsuarioUseCase } from './application/use-cases/cambiar-estado-usuario.use-case';
import { EditarUsuarioUseCase } from './application/use-cases/editar-usuario.use-case';
import { EliminarUsuarioUseCase } from './application/use-cases/eliminar-usuario.use-case';
import { ListarUsuariosUseCase } from './application/use-cases/listar-usuarios.use-case';
import { GESTION_USUARIOS_REPOSITORY } from './domain/ports/gestion-usuarios-repository.port';
import { GestionUsuariosController } from './infrastructure/http/controllers/gestion-usuarios.controller';
import { GestionUsuariosTypeOrmRepository } from './infrastructure/persistence/gestion-usuarios-typeorm.repository';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity, RolOrmEntity])],
  controllers: [GestionUsuariosController],
  providers: [
    ListarUsuariosUseCase,
    AgregarUsuarioUseCase,
    EditarUsuarioUseCase,
    CambiarEstadoUsuarioUseCase,
    EliminarUsuarioUseCase,
    {
      provide: GESTION_USUARIOS_REPOSITORY,
      useClass: GestionUsuariosTypeOrmRepository,
    },
  ],
})
export class GestionUsuariosModule {}
