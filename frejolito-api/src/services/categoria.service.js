import * as repo from '../repositories/categoria.repository.js';
import { Producto } from '../models/index.js';
import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { debeValidar, soloCampos, textoValido } from '../utils/campos.js';

const CAMPOS = ['nombre', 'area_preparacion'];
const AREAS = ['COCINA', 'BARRA'];
function validar(d, parcial = false) {
  const errores = [];
  if (debeValidar(d, 'nombre', parcial) && !(textoValido(d.nombre) && d.nombre.trim().length <= 50)) errores.push('el nombre de la categoría es obligatorio y admite máximo 50 caracteres');
  if (debeValidar(d, 'area_preparacion', parcial) && d.area_preparacion !== undefined && !AREAS.includes(d.area_preparacion)) errores.push(`area_preparacion debe ser: ${AREAS.join(', ')}`);
  if (errores.length) throw solicitudInvalida('Datos no válidos', errores);
}
export function listar(query = {}) {
  if (query.area_preparacion && !AREAS.includes(query.area_preparacion)) throw solicitudInvalida(`area_preparacion debe ser: ${AREAS.join(', ')}`);
  return repo.listar({ q: query.q, area_preparacion: query.area_preparacion });
}
export async function obtener(id) { const categoria = await repo.buscarPorId(id); if (!categoria) throw noEncontrado('La categoría'); return categoria; }
export async function crear(body = {}) { const datos = soloCampos(body, CAMPOS); validar(datos); return repo.crear(datos); }
export async function actualizar(id, body = {}) {
  await obtener(id); const datos = soloCampos(body, CAMPOS);
  if (!Object.keys(datos).length) throw solicitudInvalida('No se envió ningún campo para actualizar');
  validar(datos, true); return repo.actualizar(id, datos);
}
export async function eliminar(id) {
  await obtener(id);
  if (await Producto.count({ where: { categoria_id: id } })) throw conflicto('No se puede eliminar una categoría que contiene productos');
  await repo.eliminar(id);
}
