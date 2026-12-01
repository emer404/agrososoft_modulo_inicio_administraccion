import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { Roles } from '../../../../shared/auth/roles.decorator';
import { AgregarUsuarioUseCase } from '../../../application/use-cases/agregar-usuario.use-case';
import { CambiarEstadoUsuarioUseCase } from '../../../application/use-cases/cambiar-estado-usuario.use-case';
import { EditarUsuarioUseCase } from '../../../application/use-cases/editar-usuario.use-case';
import { EliminarUsuarioUseCase } from '../../../application/use-cases/eliminar-usuario.use-case';
import { ListarUsuariosUseCase } from '../../../application/use-cases/listar-usuarios.use-case';
import { AgregarUsuarioDto } from './dto/agregar-usuario.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { EditarUsuarioDto } from './dto/editar-usuario.dto';

@Roles('ADMIN')
@Controller('gestion-usuarios')
export class GestionUsuariosController {
  constructor(
    private readonly listarUsuarios: ListarUsuariosUseCase,
    private readonly agregarUsuario: AgregarUsuarioUseCase,
    private readonly editarUsuario: EditarUsuarioUseCase,
    private readonly cambiarEstadoUsuario: CambiarEstadoUsuarioUseCase,
    private readonly eliminarUsuario: EliminarUsuarioUseCase,
  ) {}

  @Get()
  listar() {
    return this.listarUsuarios.execute();
  }

  @Get('roles')
  listarRoles() {
    return this.listarUsuarios.listarRoles();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  agregar(@Body() dto: AgregarUsuarioDto) {
    return this.agregarUsuario.execute(dto);
  }

  @Patch(':id')
  editar(@Param('id', ParseIntPipe) id: number, @Body() dto: EditarUsuarioDto) {
    return this.editarUsuario.execute({ id, ...dto });
  }

  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CambiarEstadoDto,
    @CurrentUser() usuario: JwtPayload,
  ) {
    return this.cambiarEstadoUsuario.execute({
      id,
      estado: dto.estado,
      usuarioActualId: usuario.sub,
    });
  }

  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() usuario: JwtPayload,
  ) {
    return this.eliminarUsuario.execute(id, usuario.sub);
  }
}
