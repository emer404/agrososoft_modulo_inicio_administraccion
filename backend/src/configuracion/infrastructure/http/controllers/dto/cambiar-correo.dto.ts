import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class CambiarCorreoDto {
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(150)
  nuevoCorreo!: string;

  @IsNotEmpty({ message: 'Debes confirmar el nuevo correo' })
  confirmarCorreo!: string;
}
