import { MigrationInterface, QueryRunner } from 'typeorm';

// Roles base: el registro público asigna DEFAULT_ROL_ID=2 (USER).
export class SeedRoles1796083600000 implements MigrationInterface {
  name = 'SeedRoles1796083600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "roles" ("id", "nombre", "descripcion", "estado") VALUES
        (1, 'ADMIN', 'Administrador del sistema', 'ACTIVO'),
        (2, 'USER', 'Usuario estándar', 'ACTIVO'),
        (3, 'OPERATOR', 'Operador', 'ACTIVO')
      ON CONFLICT ("nombre") DO NOTHING
    `);
    await queryRunner.query(
      `SELECT setval(pg_get_serial_sequence('roles', 'id'), (SELECT MAX("id") FROM "roles"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "roles" WHERE "nombre" IN ('ADMIN', 'USER', 'OPERATOR')`,
    );
  }
}
