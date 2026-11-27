import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsuarioOrmEntity } from './infrastructure/persistence/usuario.orm-entity';
import { UsuarioTypeOrmRepository } from './infrastructure/persistence/usuario-typeorm.repository';
import { USUARIO_REPOSITORY } from './domain/ports/usuario-repository.port';
import { CrearUsuarioUseCase } from './application/use-cases/crear-usuario.use-case';
import { RestablecerPasswordUseCase } from './application/use-cases/restablecer-password.use-case';
import { UsuarioController } from './infrastructure/http/controllers/usuario.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity])],
  controllers: [UsuarioController],
  providers: [
    CrearUsuarioUseCase,
    RestablecerPasswordUseCase,
    {
      provide: USUARIO_REPOSITORY,
      useClass: UsuarioTypeOrmRepository,
    },
  ],
  exports: [USUARIO_REPOSITORY],
})
export class UsuariosModule {}
