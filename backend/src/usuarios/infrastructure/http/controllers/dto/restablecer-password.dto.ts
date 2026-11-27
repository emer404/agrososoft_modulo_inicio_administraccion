import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RestablecerPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'El token de recuperación es obligatorio' })
  resetToken!: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres' })
  nuevaPassword!: string;
}
