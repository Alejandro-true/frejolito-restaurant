// Traduce errores de Sequelize/PostgreSQL a respuestas HTTP comprensibles.
import {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError,
  DatabaseError,
  ConnectionError
} from 'sequelize';
import { HttpError } from './http-error.js';

const nombreRestriccion = (msg = '') => msg.match(/constraint\s+[`'"]?(\w+)[`'"]?/i)?.[1];

export function traducirErrorBD(err) {
  // UNIQUE (matrícula repetida) -> 409
  // Va antes que ValidationError porque UniqueConstraintError hereda de él.
  if (err instanceof UniqueConstraintError) {
    const campos = Object.keys(err.fields ?? {}).join(', ');
    return new HttpError(409, `Ya existe un registro con ese valor${campos ? ` (${campos})` : ''}`);
  }

  if (err instanceof DatabaseError && ['23505'].includes(err.original?.code)) {
    return new HttpError(409, 'Ya existe un registro con ese valor');
  }

  // Foreign keys: PostgreSQL utiliza 23503.
  if (err instanceof ForeignKeyConstraintError) {
    const fk = nombreRestriccion(err.original?.sqlMessage);
    return ['23503'].includes(err.original?.code) && /delete|update/i.test(err.message)
      ? new HttpError(409, 'No se puede eliminar: existen registros relacionados', fk && [fk])
      : new HttpError(400, 'La referencia indicada no existe', fk && [fk]);
  }

  // Validadores del modelo (notEmpty, isIn, min, max...) -> 400
  if (err instanceof ValidationError) {
    return new HttpError(400, 'Datos no válidos', err.errors.map((e) => e.message));
  }

  // Servidor apagado, credenciales incorrectas, base inexistente -> 503
  if (err instanceof ConnectionError) {
    return new HttpError(503, 'La base de datos no está disponible');
  }

  if (err instanceof DatabaseError && ['23514', '22P02', '22001', '22003', '23502'].includes(err.original?.code)) {
    const ck = nombreRestriccion(err.original.sqlMessage) ?? err.original.sqlMessage;
    return new HttpError(400, 'Se violó una regla de la base de datos', [ck]);
  }

  return err;
}
