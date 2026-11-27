import { SetMetadata } from '@nestjs/common';

export const PERMISOS_KEY = 'permisos';

/**
 * Exige que el usuario tenga todos los permisos indicados.
 * Los permisos se resuelven desde `permisos` + `rol_permisos` (según su rol)
 * y `usuarios_permisos` (asignaciones directas), todos en estado ACTIVO.
 * El rol ADMIN siempre pasa (superusuario).
 *
 * @example @Permisos('ventas:anular')
 */
export const Permisos = (...permisos: string[]) =>
  SetMetadata(PERMISOS_KEY, permisos);
