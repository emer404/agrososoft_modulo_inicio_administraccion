import { Module } from '@nestjs/common';

import { UsuariosModule } from '../usuarios/usuarios.module';
import { LoginLockoutService } from './application/services/login-lockout.service';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { LoginController } from './infrastructure/http/controllers/login.controller';

@Module({
  imports: [UsuariosModule],
  controllers: [LoginController],
  providers: [LoginUseCase, LoginLockoutService],
  exports: [LoginUseCase],
})
export class LoginModule {}
