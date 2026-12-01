import { Body, Controller, Patch } from '@nestjs/common';

import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { CambiarCorreoUseCase } from '../../../application/use-cases/cambiar-correo.use-case';
import { CambiarNombreUseCase } from '../../../application/use-cases/cambiar-nombre.use-case';
import { CambiarCorreoDto } from './dto/cambiar-correo.dto';
import { CambiarNombreDto } from './dto/cambiar-nombre.dto';

@Controller('configuracion')
export class ConfiguracionController {
  constructor(
    private readonly cambiarNombreUseCase: CambiarNombreUseCase,
    private readonly cambiarCorreoUseCase: CambiarCorreoUseCase,
  ) {}

  @Patch('nombre')
  cambiarNombre(
    @CurrentUser() usuario: JwtPayload,
    @Body() dto: CambiarNombreDto,
  ) {
    return this.cambiarNombreUseCase.execute({
      usuarioId: usuario.sub,
      nombreUsuario: dto.nombreUsuario,
    });
  }

  @Patch('correo')
  cambiarCorreo(
    @CurrentUser() usuario: JwtPayload,
    @Body() dto: CambiarCorreoDto,
  ) {
    return this.cambiarCorreoUseCase.execute({
      usuarioId: usuario.sub,
      ...dto,
    });
  }
}
