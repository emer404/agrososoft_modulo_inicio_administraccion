import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import { Public } from '../../../../shared/auth/public.decorator';
import { RateLimit } from '../../../../shared/auth/rate-limit.decorator';
import { RateLimitGuard } from '../../../../shared/auth/rate-limit.guard';
import { CrearUsuarioUseCase } from '../../../application/use-cases/crear-usuario.use-case';
import { RestablecerPasswordUseCase } from '../../../application/use-cases/restablecer-password.use-case';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { RestablecerPasswordDto } from './dto/restablecer-password.dto';

@Controller('usuarios')
export class UsuarioController {
  constructor(
    private readonly crearUsuarioUseCase: CrearUsuarioUseCase,
    private readonly restablecerPasswordUseCase: RestablecerPasswordUseCase,
  ) {}

  // ─── POST /usuarios ─────────────────────────────────────────────────────────
  /** Registro público de una cuenta nueva (sin JWT). */
  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  crear(@Body() dto: CrearUsuarioDto) {
    return this.crearUsuarioUseCase.execute(dto);
  }

  // ─── POST /usuarios/restablecer-password ─────────────────────────────────────
  /**
   * Cambia la contraseña usando el token temporal emitido al verificar el
   * código de recuperación. No requiere sesión iniciada.
   */
  @Public()
  @UseGuards(RateLimitGuard)
  @RateLimit({ limite: 10, ventanaMs: 15 * 60 * 1000 })
  @Post('restablecer-password')
  @HttpCode(HttpStatus.OK)
  restablecerPassword(@Body() dto: RestablecerPasswordDto) {
    return this.restablecerPasswordUseCase.execute(dto);
  }
}
