import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marca un controlador o handler como accesible sin JWT.
 * El guard global lo omite; el resto de endpoints queda protegido por defecto.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
