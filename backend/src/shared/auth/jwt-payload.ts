/**
 * Contenido del JWT emitido por el login.
 * `sub` es el id del usuario autenticado.
 */
export interface JwtPayload {
  sub: number;
  correo: string;
  rolId: number;
  iat?: number;
  exp?: number;
}
