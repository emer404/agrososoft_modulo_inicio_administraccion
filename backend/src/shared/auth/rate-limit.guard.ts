import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RATE_LIMIT_KEY, RateLimitOptions } from './rate-limit.decorator';

/**
 * Rate limit en memoria por IP y por handler.
 *
 * NOTA: el contador vive en el proceso; si el backend corre en varias
 * instancias cada una lleva su propio conteo y se reinicia al reiniciar.
 * Para despliegues multi-instancia usar un almacén compartido (p. ej. Redis).
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.getAllAndOverride<RateLimitOptions>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!options) {
      return true;
    }

    if (this.hits.size > 5000) {
      this.limpiar(options.ventanaMs);
    }

    const request = context.switchToHttp().getRequest<{
      ip?: string;
      socket?: { remoteAddress?: string };
    }>();
    const ip = request.ip ?? request.socket?.remoteAddress ?? 'desconocida';
    const key = `${context.getHandler().name}:${ip}`;
    const now = Date.now();

    const recientes = (this.hits.get(key) ?? []).filter(
      (timestamp) => now - timestamp < options.ventanaMs,
    );

    if (recientes.length >= options.limite) {
      this.hits.set(key, recientes);
      throw new HttpException(
        'Demasiados intentos. Vuelve a intentarlo más tarde.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    recientes.push(now);
    this.hits.set(key, recientes);
    return true;
  }

  private limpiar(ventanaMs: number): void {
    const now = Date.now();
    for (const [key, timestamps] of this.hits) {
      const vigentes = timestamps.filter((t) => now - t < ventanaMs);
      if (vigentes.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, vigentes);
      }
    }
  }
}
