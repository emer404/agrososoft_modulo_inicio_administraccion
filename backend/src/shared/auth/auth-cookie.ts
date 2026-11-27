import type { CookieOptions } from 'express';

/** Nombre de la cookie que transporta el JWT de sesión. */
export const AUTH_COOKIE_NAME = 'agrosoft_access_token';

const leerSameSite = (): CookieOptions['sameSite'] => {
  const valor = (process.env.COOKIE_SAMESITE ?? 'lax').toLowerCase();
  return valor === 'strict' || valor === 'none' ? valor : 'lax';
};

/**
 * Opciones de la cookie de sesión.
 *
 * - `HttpOnly`: el JavaScript del navegador no puede leer el token (evita XSS).
 * - `Secure`: solo se envía por HTTPS. Activado por defecto en producción y
 *   configurable con COOKIE_SECURE para otros entornos con TLS.
 * - `SameSite`: `lax` por defecto, suficiente para bloquear envíos cross-site
 *   de formularios/fetch. `none` (requerido si frontend y API están en sitios
 *   distintos) obliga a `Secure`, tal como exigen los navegadores.
 * - `path: '/'` para que aplique a toda la API; `maxAge` se iguala a la
 *   expiración real del JWT cuando se conoce.
 */
export const opcionesCookieSesion = (expiraEnMs?: number): CookieOptions => {
  const sameSite = leerSameSite();
  const secure =
    sameSite === 'none'
      ? true
      : process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === 'true'
        : process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    ...(expiraEnMs && expiraEnMs > 0 ? { maxAge: expiraEnMs } : {}),
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
  };
};
