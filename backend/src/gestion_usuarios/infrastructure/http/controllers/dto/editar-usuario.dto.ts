import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class EditarUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })
  @Matches(/^\S+\s+\S+/, { message: 'Escribe el nombre y el apellido' })
  @MaxLength(200)
  nombreCompleto!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string;

  @IsInt({ message: 'El rol es obligatorio' })
  @Min(1)
  rolId!: number;
}
