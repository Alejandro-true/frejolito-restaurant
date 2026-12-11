import app from './app.js';
import { env } from './config/env.js';
import { probarConexion } from './config/db.js';

try {
  const info = await probarConexion();
  console.log(`PostgreSQL conectado: ${info.bd} como ${info.usuario}`);
} catch (err) {
  console.error(`No se pudo conectar a PostgreSQL: ${err.message}`);
}

app.listen(env.port, () => {
  console.log(`API Ucayali Express en http://localhost:${env.port}/api`);
});
