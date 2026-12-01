import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class AgregarUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })
  @Matches(/^\S+\s+\S+/, { message: 'Escribe el nombre y el apellido' })
  @MaxLength(200)
  nombreCompleto!: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(150)
  correo!: string;

  @IsInt({ message: 'El rol es obligatorio' })
  @Min(1)
  rolId!: number;

  @IsOptional()
  @IsIn(['ACTIVO', 'INACTIVO'], {
    message: "El estado debe ser 'ACTIVO' o 'INACTIVO'",
  })
  estado?: string;
}
