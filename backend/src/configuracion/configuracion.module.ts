import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsuarioOrmEntity } from '../usuarios/infrastructure/persistence/usuario.orm-entity';
import { CambiarCorreoUseCase } from './application/use-cases/cambiar-correo.use-case';
import { CambiarNombreUseCase } from './application/use-cases/cambiar-nombre.use-case';
import { CONFIGURACION_REPOSITORY } from './domain/ports/configuracion-repository.port';
import { ConfiguracionController } from './infrastructure/http/controllers/configuracion.controller';
import { ConfiguracionTypeOrmRepository } from './infrastructure/persistence/configuracion-typeorm.repository';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity])],
  controllers: [ConfiguracionController],
  providers: [
    CambiarNombreUseCase,
    CambiarCorreoUseCase,
    {
      provide: CONFIGURACION_REPOSITORY,
      useClass: ConfiguracionTypeOrmRepository,
    },
  ],
})
export class ConfiguracionModule {}
