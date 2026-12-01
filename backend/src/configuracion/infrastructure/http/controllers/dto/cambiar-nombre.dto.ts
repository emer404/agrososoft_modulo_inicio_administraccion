import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CambiarNombreDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  @MaxLength(200)
  nombreUsuario!: string;
}
