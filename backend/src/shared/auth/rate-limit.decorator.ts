import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rateLimit';

export interface RateLimitOptions {
  /** Peticiones permitidas dentro de la ventana. */
  limite: number;
  /** Tamaño de la ventana en milisegundos. */
  ventanaMs: number;
}

/**
 * Limita cuántas veces puede llamarse un endpoint desde la misma IP.
 * Pensado para endpoints públicos sensibles (login, envío/verificación de
 * códigos). Requiere RateLimitGuard en el handler.
 */
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata<string, RateLimitOptions>(RATE_LIMIT_KEY, options);
