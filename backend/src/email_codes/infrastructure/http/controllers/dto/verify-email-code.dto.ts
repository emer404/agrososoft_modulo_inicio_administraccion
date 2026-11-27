import { IsString, IsNotEmpty, Matches, IsEmail, IsIn } from 'class-validator';
import type { TipoEmailCode } from '../../../../domain/entities/email_code.entity';

/**
 * DTO para verificar un código de email recibido por el usuario.
 * Endpoint: POST /api/v1/email-codes/verificar
 *
 * El cliente envía el correo de la cuenta junto con el tipo y el código de
 * 6 dígitos que le llegó, para que el intento se cuente sólo contra ese código.
 * El usuarioId se resuelve en el servidor a partir del correo.
 */
export class VerifyEmailCodeDto {
  /** Correo de la cuenta dueña del código que se está verificando */
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  correo: string;

  @IsIn(['VERIFICACION', 'RECUPERACION'], {
    message: "El tipo debe ser 'VERIFICACION' o 'RECUPERACION'",
  })
  tipo: TipoEmailCode;

  /** Código numérico de 6 dígitos enviado al correo del usuario */
  @IsString()
  @IsNotEmpty({ message: 'El código es obligatorio' })
  @Matches(/^\d{6}$/, {
    message: 'El código debe ser numérico y tener exactamente 6 dígitos',
  })
  codigo: string;
}
