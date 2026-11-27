// Crea las 6 tablas de los módulos de actividades (actividades, actividad_historial,
// actividades_evidencias, actividades_herramientas, actividades_responsables,
// actividades_servicios). Las FK hacia `actividades` (id_actividad, ON DELETE CASCADE)
// las crea TypeORM automáticamente porque están declaradas en los entidades (@ManyToOne).
// Solo se añade a mano la FK de id_usuario -> usuarios.id.
// OJO: DataSource con SOLO esas entidades, no toca las tablas existentes.
const { DataSource } = require('typeorm');
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) => env.split('\n').find((l) => l.startsWith(k + '='))?.split('=')[1]?.trim();

const D = path.join(__dirname, '..', 'dist');
const entities = [
  require(path.join(D, 'actividades/infrastructure/persistence/actividad.orm-entity.js')).ActividadOrmEntity,
  require(path.join(D, 'actividad_historial/infrastructure/persistence/actividad-historial.orm-entity.js')).ActividadHistorialOrmEntity,
  require(path.join(D, 'actividades_evidencias/infrastructure/persistence/actividad-evidencia.orm-entity.js')).ActividadEvidenciaOrmEntity,
  require(path.join(D, 'actividades_herramientas/infrastructure/persistence/actividad-herramienta.orm-entity.js')).ActividadHerramientaOrmEntity,
  require(path.join(D, 'actividades_responsables/infrastructure/persistence/actividad-responsable.orm-entity.js')).ActividadResponsableOrmEntity,
  require(path.join(D, 'actividades_servicios/infrastructure/persistence/actividad-servicio.orm-entity.js')).ActividadServicioOrmEntity,
];

// FKs que TypeORM NO crea porque id_usuario es una columna plana (apunta a una tabla de otro módulo)
const extraFks = [
  { table: 'actividad_historial', col: 'id_usuario', ref: 'usuarios', refCol: 'id', name: 'fk_historial_usuario' },
  { table: 'actividades_responsables', col: 'id_usuario', ref: 'usuarios', refCol: 'id', name: 'fk_responsable_usuario' },
];

(async () => {
  const ds = new DataSource({
    type: 'postgres',
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    username: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
    entities,
    synchronize: true, // solo sincroniza las 6 entidades cargadas
    logging: false,
  });

  await ds.initialize();
  console.log('✔ Tablas creadas/verificadas por TypeORM (incluye FK id_actividad → actividades con CASCADE)');
  await ds.destroy();

  const pgClient = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });
  await pgClient.connect();

  for (const fk of extraFks) {
    const { rows } = await pgClient.query(
      `SELECT 1 FROM information_schema.table_constraints
       WHERE constraint_schema='public' AND table_name=$1 AND constraint_name=$2 AND constraint_type='FOREIGN KEY'`,
      [fk.table, fk.name],
    );
    if (rows.length) {
      console.log(`  • ${fk.name} ya existe, se omite`);
      continue;
    }
    await pgClient.query(
      `ALTER TABLE "${fk.table}" ADD CONSTRAINT "${fk.name}"
       FOREIGN KEY ("${fk.col}") REFERENCES "${fk.ref}" ("${fk.refCol}")`,
    );
    console.log(`  ✔ FK ${fk.table}.${fk.col} → ${fk.ref}.id (${fk.name})`);
  }

  await pgClient.end();
  console.log('Listo.');
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
