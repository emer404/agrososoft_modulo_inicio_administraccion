// Agrega la columna de intentos fallidos a la tabla email_codes.
// Necesario porque TypeORM tiene synchronize: false.
// Uso: node scripts/add-email-codes-intentos-fallidos.js
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) =>
  env
    .split('\n')
    .find((l) => l.startsWith(k + '='))
    ?.split('=')[1]
    ?.trim();

(async () => {
  const client = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });

  await client.connect();
  await client.query(
    'ALTER TABLE "email_codes" ADD COLUMN IF NOT EXISTS "intentosFallidos" integer NOT NULL DEFAULT 0',
  );
  console.log('✔ Columna intentosFallidos agregada/verificada en email_codes');
  await client.end();
})().catch((error) => {
  console.error('❌ Error al actualizar email_codes:', error.message);
  process.exit(1);
});
