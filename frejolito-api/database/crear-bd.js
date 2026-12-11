import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { Client } from 'pg';

const ruta = new URL('./script.sql', import.meta.url);

let conexion;
try {
  const sql = await readFile(ruta, 'utf8');
  if (!sql.replace(/--.*$/gm, '').trim()) {
    throw new Error('database/script.sql está vacío');
  }
  conexion = new Client({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_ADMIN_DATABASE ?? 'postgres'
  });
  await conexion.connect();
  await conexion.query(sql);
  console.log('Script ejecutado correctamente');
} catch (err) {
  console.error('No se pudo ejecutar el script');
  console.error(`Error: ${err.code ?? '-'}`);
  console.error(`Mensaje: ${err.message}`);
  process.exitCode = 1;
} finally {
  await conexion?.end();
}