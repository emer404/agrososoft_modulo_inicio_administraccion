import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RolOrmEntity } from '../roles/infrastructure/persistence/rol.orm-entity';
import { UsuarioOrmEntity } from '../usuarios/infrastructure/persistence/usuario.orm-entity';
import { CambiarPasswordUseCase } from './application/use-cases/cambiar-password.use-case';
import { EditarPerfilUseCase } from './application/use-cases/editar-perfil.use-case';
import { ObtenerPerfilUseCase } from './application/use-cases/obtener-perfil.use-case';
import { PERFIL_REPOSITORY } from './domain/ports/perfil-repository.port';
import { PerfilController } from './infrastructure/http/controllers/perfil.controller';
import { PerfilTypeOrmRepository } from './infrastructure/persistence/perfil-typeorm.repository';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity, RolOrmEntity])],
  controllers: [PerfilController],
  providers: [
    ObtenerPerfilUseCase,
    EditarPerfilUseCase,
    CambiarPasswordUseCase,
    {
      provide: PERFIL_REPOSITORY,
      useClass: PerfilTypeOrmRepository,
    },
  ],
})
export class PerfilModule {}
