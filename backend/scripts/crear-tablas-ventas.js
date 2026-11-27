// Crea las 8 tablas de los módulos integrados (clientes, productos_agro, lotes_produccion,
// movimientos_produccion, ventas, ventas_detalles, facturas, pagos) y sus foreign keys.
// OJO: usa un DataSource con SOLO esas entidades, por lo que no toca las tablas existentes.
const { DataSource } = require('typeorm');
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) => env.split('\n').find((l) => l.startsWith(k + '='))?.split('=')[1]?.trim();

const D = path.join(__dirname, '..', 'dist');
const entities = [
  require(path.join(D, 'clientes/infrastructure/persistence/cliente.orm-entity.js')).ClienteOrmEntity,
  require(path.join(D, 'productos_agro/infrastructure/persistence/producto-agro.orm-entity.js')).ProductoAgroOrmEntity,
  require(path.join(D, 'lotes_produccion/infrastructure/persistence/lote-produccion.orm-entity.js')).LoteProduccionOrmEntity,
  require(path.join(D, 'movimientos_produccion/infrastructure/persistence/movimiento-produccion.orm-entity.js')).MovimientoProduccionOrmEntity,
  require(path.join(D, 'ventas/infrastructure/persistence/venta.orm-entity.js')).VentaOrmEntity,
  require(path.join(D, 'ventas_detalles/infrastructure/persistence/venta-detalle.orm-entity.js')).VentaDetalleOrmEntity,
  require(path.join(D, 'facturas/infrastructure/persistence/factura.orm-entity.js')).FacturaOrmEntity,
  require(path.join(D, 'pagos/infrastructure/persistence/pago.orm-entity.js')).PagoOrmEntity,
];

// Foreign keys (columnas como cultivo_id / lote_id / sub_lote_id / actividad_cosecha_id
// NO llevan FK porque apuntan a tablas de otros módulos que aún no existen)
const fks = [
  { table: 'ventas', col: 'cliente_id', ref: 'clientes', refCol: 'id', name: 'fk_ventas_cliente' },
  { table: 'ventas', col: 'usuario_id', ref: 'usuarios', refCol: 'id', name: 'fk_ventas_usuario' },
  { table: 'ventas', col: 'anulada_por_usuario_id', ref: 'usuarios', refCol: 'id', name: 'fk_ventas_usuario_anulacion' },
  { table: 'ventas_detalles', col: 'venta_id', ref: 'ventas', refCol: 'id', name: 'fk_venta_detalle_venta' },
  { table: 'ventas_detalles', col: 'producto_agro_id', ref: 'productos_agro', refCol: 'id', name: 'fk_venta_detalle_producto' },
  { table: 'ventas_detalles', col: 'lote_produccion_id', ref: 'lotes_produccion', refCol: 'id', name: 'fk_venta_detalle_lote' },
  { table: 'pagos', col: 'venta_id', ref: 'ventas', refCol: 'id', name: 'fk_pagos_venta' },
  { table: 'facturas', col: 'venta_id', ref: 'ventas', refCol: 'id', name: 'fk_facturas_venta' },
  { table: 'lotes_produccion', col: 'producto_agro_id', ref: 'productos_agro', refCol: 'id', name: 'fk_lote_producto' },
  { table: 'movimientos_produccion', col: 'lote_produccion_id', ref: 'lotes_produccion', refCol: 'id', name: 'fk_movimiento_lote' },
  { table: 'movimientos_produccion', col: 'venta_id', ref: 'ventas', refCol: 'id', name: 'fk_movimiento_venta' },
  { table: 'movimientos_produccion', col: 'usuario_id', ref: 'usuarios', refCol: 'id', name: 'fk_movimiento_usuario' },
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
    synchronize: true, // solo sincroniza las 8 entidades cargadas
    logging: false,
  });

  await ds.initialize();
  console.log('✔ Tablas creadas/verificadas por TypeORM');
  await ds.destroy();

  const pgClient = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });
  await pgClient.connect();

  for (const fk of fks) {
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
