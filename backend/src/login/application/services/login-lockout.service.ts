import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const HORA = 60 * MINUTO;

/** Intentos fallidos permitidos antes del primer bloqueo. */
export const MAX_INTENTOS_ANTES_DE_BLOQUEO = 5;

/** Bloqueo progresivo: cada nivel alcanzado dura más que el anterior. */
const DURACIONES_BLOQUEO_MS = [
  1 * MINUTO,
  5 * MINUTO,
  15 * MINUTO,
  30 * MINUTO,
];

/** Sin actividad durante este tiempo se olvida el historial del correo. */
const VENTANA_INACTIVIDAD_MS = 24 * HORA;

interface EstadoCorreo {
  /** Fallos acumulados desde el último bloqueo. */
  fallos: number;
  /** Cuántos bloqueos ha acumulado el correo (define la duración). */
  nivel: number;
  /** Timestamp hasta el que está bloqueado (0 = sin bloqueo). */
  bloqueadoHasta: number;
  ultimaActividad: number;
}

/**
 * Bloqueo progresivo de login por correo.
 *
 * Cuenta los intentos fallidos de cada correo y, al llegar al máximo, lo
 * bloquea durante un tiempo que crece en cada reincidencia
 * (1 → 5 → 15 → 30 minutos). Un login correcto limpia el historial.
 *
 * El contador es por correo, así que distribuir los ataques entre IPs no
 * evita el bloqueo (el RateLimitGuard por IP sí se sortea de esa forma).
 *
 * NOTA: el estado vive en memoria del proceso; si el backend corre en varias
 * instancias cada una lleva su propio conteo y se reinicia al reiniciar.
 * Para despliegues multi-instancia usar un almacén compartido (p. ej. Redis).
 */
@Injectable()
export class LoginLockoutService {
  private readonly estados = new Map<string, EstadoCorreo>();

  /** Lanza 429 si el correo está bloqueado en este momento. */
  verificarBloqueo(correo: string): void {
    const estado = this.estados.get(correo);
    if (!estado) {
      return;
    }

    const now = Date.now();

    if (estado.bloqueadoHasta > now) {
      const minutosRestantes = Math.ceil(
        (estado.bloqueadoHasta - now) / MINUTO,
      );
      throw new HttpException(
        `Demasiados intentos fallidos. Inténtalo de nuevo en ${minutosRestantes} minuto(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (estado.bloqueadoHasta !== 0) {
      // El bloqueo expiró: se permite volver a intentar, conservando el nivel
      // para que una reincidencia dure más.
      estado.bloqueadoHasta = 0;
      estado.fallos = 0;
      estado.ultimaActividad = now;
      this.estados.set(correo, estado);
    }
  }

  /** Registra un intento fallido y aplica el bloqueo si corresponde. */
  registrarFallo(correo: string): void {
    const now = Date.now();
    const estado = this.estadoDe(correo, now);

    estado.fallos += 1;
    estado.ultimaActividad = now;

    if (estado.fallos >= MAX_INTENTOS_ANTES_DE_BLOQUEO) {
      const duracion =
        DURACIONES_BLOQUEO_MS[
          Math.min(estado.nivel, DURACIONES_BLOQUEO_MS.length - 1)
        ];
      estado.nivel = Math.min(estado.nivel + 1, DURACIONES_BLOQUEO_MS.length);
      estado.bloqueadoHasta = now + duracion;
      estado.fallos = 0;
    }

    this.estados.set(correo, estado);
    this.limpiarSiCrece(now);
  }

  /** Un login correcto borra el historial de fallos del correo. */
  registrarExito(correo: string): void {
    this.estados.delete(correo);
  }

  private estadoDe(correo: string, now: number): EstadoCorreo {
    const existente = this.estados.get(correo);

    if (!existente) {
      return { fallos: 0, nivel: 0, bloqueadoHasta: 0, ultimaActividad: now };
    }

    if (now - existente.ultimaActividad > VENTANA_INACTIVIDAD_MS) {
      return { fallos: 0, nivel: 0, bloqueadoHasta: 0, ultimaActividad: now };
    }

    return existente;
  }

  private limpiarSiCrece(now: number): void {
    if (this.estados.size <= 5000) {
      return;
    }

    for (const [correo, estado] of this.estados) {
      const inactivo = now - estado.ultimaActividad > VENTANA_INACTIVIDAD_MS;
      const bloqueado = estado.bloqueadoHasta > now;
      if (inactivo && !bloqueado) {
        this.estados.delete(correo);
      }
    }
  }
}
