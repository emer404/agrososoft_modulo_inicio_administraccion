import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';

import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { CambiarPasswordUseCase } from '../../../application/use-cases/cambiar-password.use-case';
import { EditarPerfilUseCase } from '../../../application/use-cases/editar-perfil.use-case';
import { ObtenerPerfilUseCase } from '../../../application/use-cases/obtener-perfil.use-case';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { EditarPerfilDto } from './dto/editar-perfil.dto';

@Controller('perfil')
export class PerfilController {
  constructor(
    private readonly obtenerPerfilUseCase: ObtenerPerfilUseCase,
    private readonly editarPerfilUseCase: EditarPerfilUseCase,
    private readonly cambiarPasswordUseCase: CambiarPasswordUseCase,
  ) {}

  @Get()
  obtener(@CurrentUser() usuario: JwtPayload) {
    return this.obtenerPerfilUseCase.execute(usuario.sub);
  }

  @Patch()
  editar(@CurrentUser() usuario: JwtPayload, @Body() dto: EditarPerfilDto) {
    return this.editarPerfilUseCase.execute({ usuarioId: usuario.sub, ...dto });
  }

  @Patch('password')
  @HttpCode(HttpStatus.OK)
  cambiarPassword(
    @CurrentUser() usuario: JwtPayload,
    @Body() dto: CambiarPasswordDto,
  ) {
    return this.cambiarPasswordUseCase.execute({
      usuarioId: usuario.sub,
      ...dto,
    });
  }
}
