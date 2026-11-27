import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateRolUseCase } from './application/use-cases/create-rol.use-case';
import { GetRolUseCase } from './application/use-cases/get-rol.use-case';
import { ROL_REPOSITORY } from './domain/ports/rol-repository.port';
import { RolTypeOrmRepository } from './infrastructure/persistence/rol-typeorm.repository';
import { RolOrmEntity } from './infrastructure/persistence/rol.orm-entity';
import { RolController } from './infrastructure/http/controllers/rol.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RolOrmEntity])],
  controllers: [RolController],
  providers: [
    { provide: ROL_REPOSITORY, useClass: RolTypeOrmRepository },
    CreateRolUseCase,
    GetRolUseCase,
  ],
  exports: [ROL_REPOSITORY, CreateRolUseCase, GetRolUseCase],
})
export class RolesModule {}
