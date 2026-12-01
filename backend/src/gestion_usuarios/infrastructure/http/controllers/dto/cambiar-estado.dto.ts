import { IsIn } from 'class-validator';

export class CambiarEstadoDto {
  @IsIn(['ACTIVO', 'INACTIVO'], {
    message: "El estado debe ser 'ACTIVO' o 'INACTIVO'",
  })
  estado!: string;
}
