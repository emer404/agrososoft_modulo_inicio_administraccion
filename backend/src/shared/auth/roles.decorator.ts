import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/** Nombres de rol usados por la aplicación (la comparación no distingue mayúsculas). */
export type RolNombre = 'ADMIN' | 'USER' | 'OPERATOR';

/**
 * Restringe un endpoint a los roles indicados.
 * Sin este decorador cualquier usuario autenticado puede acceder.
 *
 * @example @Roles('ADMIN')
 */
export const Roles = (...roles: Array<RolNombre | string>) =>
  SetMetadata(ROLES_KEY, roles);
