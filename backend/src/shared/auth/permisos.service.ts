import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * Calcula los permisos efectivos de un usuario:
 * los heredados de su rol activo más los asignados directamente a su usuario.
 */
@Injectable()
export class PermisosService {
  constructor(private readonly dataSource: DataSource) {}

  async obtenerPermisosEfectivos(usuarioId: number): Promise<Set<string>> {
    const filas: Array<{ nombre: string }> = await this.dataSource.query(
      `
        SELECT DISTINCT p.nombre
        FROM permisos p
        JOIN rol_permisos rp ON rp."permisoId" = p.id
        JOIN roles r ON r.id = rp."rolId"
        JOIN usuarios u ON u."rolId" = r.id
        WHERE u.id = $1
          AND u.estado = 'ACTIVO'
          AND r.estado = 'ACTIVO' AND r."deletedAt" IS NULL
          AND p.estado = 'ACTIVO' AND p."deletedAt" IS NULL
          AND rp.estado = 'ACTIVO' AND rp."deletedAt" IS NULL
        UNION
        SELECT DISTINCT p.nombre
        FROM permisos p
        JOIN usuarios_permisos up ON up."permisoId" = p.id
        JOIN usuarios u ON u.id = up."usuarioId"
        WHERE up."usuarioId" = $1
          AND u.estado = 'ACTIVO'
          AND p.estado = 'ACTIVO' AND p."deletedAt" IS NULL
          AND up.estado = 'ACTIVO' AND up."deletedAt" IS NULL
      `,
      [usuarioId],
    );

    return new Set(filas.map((fila) => fila.nombre.trim().toLowerCase()));
  }
}
