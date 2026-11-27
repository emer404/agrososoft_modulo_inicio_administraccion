import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createTransport, type Transporter } from 'nodemailer';
import type { TipoEmailCode } from '../../email_codes/domain/entities/email_code.entity';

export interface EnviarCodigoInput {
  destinatario: string;
  nombre?: string;
  codigo: string;
  tipo: TipoEmailCode;
  expiraEnMinutos: number;
}

const DOMINIOS_NO_ENTREGABLES = ['.local', '.localhost', '.test', '.invalid'];

/** Indica si la dirección usa un dominio que ningún proveedor entregará. */
const esDominioNoEntregable = (remitente: string): boolean => {
  const direccion = remitente.match(/[^\s<>]+@[^\s<>]+/)?.[0];
  if (!direccion) return true;

  const dominio = direccion.split('@')[1]?.toLowerCase() ?? '';
  return DOMINIOS_NO_ENTREGABLES.some((sufijo) => dominio.endsWith(sufijo));
};

const ASUNTOS: Record<TipoEmailCode, string> = {
  VERIFICACION: 'Verifica tu correo electrónico',
  RECUPERACION: 'Recupera tu contraseña',
};

/**
 * Envío de correos transaccionales por SMTP.
 *
 * Se usa SMTP (nodemailer) porque funciona con cualquier proveedor: Gmail con
 * contraseña de aplicación, Outlook, Zoho, Mailtrap, Resend/SendGrid por SMTP,
 * o un servidor propio. Solo hay que configurar las variables SMTP_* del .env.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transport: Transporter | null;
  private readonly remitente: string;

  constructor() {
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT ?? 587);
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS;
    const remitenteEnv = process.env.EMAIL_FROM?.trim();

    // Un remitente de un dominio no entregable (el placeholder .local del
    // .env.example) hace que el proveedor descarte el mensaje o lo mande a
    // spam. En ese caso se usa la propia cuenta autenticada, que es la única
    // dirección que el proveedor autoriza como remitente.
    this.remitente =
      remitenteEnv && !esDominioNoEntregable(remitenteEnv)
        ? remitenteEnv
        : user
          ? `AgroSoft <${user}>`
          : 'AgroSoft <no-reply@agrosoft.local>';

    if (!host || !user || !pass) {
      this.transport = null;
      this.logger.warn(
        'SMTP no configurado (SMTP_HOST/SMTP_USER/SMTP_PASS). Los códigos no se enviarán por correo.',
      );
      return;
    }

    this.transport = createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user, pass },
    });
  }

  estaConfigurado(): boolean {
    return this.transport !== null;
  }

  /**
   * Envía el código de 6 dígitos al correo del usuario.
   *
   * Si SMTP no está configurado:
   *  - en producción lanza 503 (nunca se queda en silencio sin enviar);
   *  - fuera de producción escribe el código en el log del servidor para poder
   *    probar el flujo sin credenciales.
   */
  async enviarCodigo(input: EnviarCodigoInput): Promise<void> {
    if (!this.transport) {
      if (process.env.NODE_ENV === 'production') {
        throw new ServiceUnavailableException(
          'El envío de correos no está configurado',
        );
      }
      this.logger.warn(
        `[DEV] Código ${input.tipo} para ${input.destinatario}: ${input.codigo} (vence en ${input.expiraEnMinutos} min)`,
      );
      return;
    }

    const asunto = ASUNTOS[input.tipo];
    const nombre = input.nombre?.trim() || 'usuario';

    await this.transport.sendMail({
      from: this.remitente,
      to: input.destinatario,
      subject: asunto,
      text: this.textoPlano(nombre, input.codigo, input.expiraEnMinutos),
      html: this.html(nombre, input.codigo, input.expiraEnMinutos, input.tipo),
    });
  }

  private textoPlano(nombre: string, codigo: string, minutos: number): string {
    return [
      `Hola ${nombre},`,
      '',
      `Tu código de AgroSoft es: ${codigo}`,
      `Vence en ${minutos} minutos y solo puede usarse una vez.`,
      '',
      'Si no solicitaste este código, ignora este mensaje.',
    ].join('\n');
  }

  private html(
    nombre: string,
    codigo: string,
    minutos: number,
    tipo: TipoEmailCode,
  ): string {
    const accion =
      tipo === 'RECUPERACION'
        ? 'para restablecer tu contraseña'
        : 'para verificar tu correo';

    return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f4f6f4;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;">AgroSoft</h1>
          <p style="margin:0 0 12px;font-size:15px;">Hola ${nombre},</p>
          <p style="margin:0 0 20px;font-size:15px;">Usa este código ${accion}:</p>
          <p style="margin:0 0 20px;font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;background:#f0fdf4;border-radius:8px;padding:16px;">${codigo}</p>
          <p style="margin:0 0 12px;font-size:14px;color:#4b5563;">El código vence en ${minutos} minutos y solo puede usarse una vez.</p>
          <p style="margin:0;font-size:13px;color:#6b7280;">Si no solicitaste este código, ignora este mensaje.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  }
}
