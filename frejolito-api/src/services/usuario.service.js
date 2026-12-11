import * as repo from '../repositories/usuario.repository.js';
import { Pedido, Usuario } from '../models/index.js';
import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { debeValidar, soloCampos, textoValido } from '../utils/campos.js';

const CAMPOS = ['nombre', 'pin_acceso', 'rol', 'activo'];
const ROLES = ['MESERO', 'COCINA', 'CAJA', 'ADMIN'];
function validar(datos, parcial = false) {
  const errores = [];
  if (debeValidar(datos, 'nombre', parcial) && !(textoValido(datos.nombre) && datos.nombre.trim().length <= 100)) errores.push('el nombre es obligatorio y debe tener máximo 100 caracteres');
  if (debeValidar(datos, 'pin_acceso', parcial) && !(typeof datos.pin_acceso === 'string' && /^\d{4,6}$/.test(datos.pin_acceso))) errores.push('el PIN debe tener entre 4 y 6 dígitos');
  if (debeValidar(datos, 'rol', parcial) && !ROLES.includes(datos.rol)) errores.push(`el rol debe ser: ${ROLES.join(', ')}`);
  if (debeValidar(datos, 'activo', parcial) && datos.activo !== undefined && typeof datos.activo !== 'boolean') errores.push('activo debe ser booleano');
  if (errores.length) throw solicitudInvalida('Datos no válidos', errores);
}
export function listar(query = {}) {
  if (query.rol && !ROLES.includes(query.rol)) throw solicitudInvalida(`el rol debe ser: ${ROLES.join(', ')}`);
  let activo;
  if (query.activo !== undefined) {
    if (!['true', 'false'].includes(String(query.activo))) throw solicitudInvalida('activo debe ser true o false');
    activo = String(query.activo) === 'true';
  }
  return repo.listar({ q: query.q, rol: query.rol, activo });
}
export async function obtener(id) { const usuario = await repo.buscarPorId(id); if (!usuario) throw noEncontrado('El usuario'); return usuario; }
export async function crear(body = {}) { const datos = soloCampos(body, CAMPOS); validar(datos); return repo.crear(datos); }
export async function actualizar(id, body = {}) {
  await obtener(id);
  const datos = soloCampos(body, CAMPOS);
  if (!Object.keys(datos).length) throw solicitudInvalida('No se envió ningún campo para actualizar');
  validar(datos, true);
  return repo.actualizar(id, datos);
}
export async function eliminar(id) {
  await obtener(id);
  if (await Pedido.count({ where: { mesero_id: id } })) throw conflicto('No se puede eliminar un usuario que tiene pedidos registrados');
  await repo.eliminar(id);
}
export async function autenticarPin({ pin_acceso } = {}) {
  if (typeof pin_acceso !== 'string' || !/^\d{4,6}$/.test(pin_acceso)) throw solicitudInvalida('El PIN debe tener entre 4 y 6 dígitos');
  const usuario = await repo.buscarPorPin(pin_acceso);
  if (!usuario) throw conflicto('PIN incorrecto o usuario inactivo');
  return usuario;
}
