import * as repo from '../repositories/producto.repository.js';
import { Categoria, DetallePedido } from '../models/index.js';
import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { debeValidar, soloCampos, textoValido } from '../utils/campos.js';

const CAMPOS = ['nombre', 'descripcion', 'precio', 'disponible', 'categoria_id'];
function validar(d, parcial = false) {
  const errores = [];
  if (debeValidar(d, 'nombre', parcial) && !(textoValido(d.nombre) && d.nombre.trim().length <= 100)) errores.push('el nombre del producto es obligatorio y admite máximo 100 caracteres');
  if (debeValidar(d, 'descripcion', parcial) && d.descripcion !== undefined && d.descripcion !== null && typeof d.descripcion !== 'string') errores.push('la descripción debe ser texto o null');
  if (debeValidar(d, 'precio', parcial) && !(typeof d.precio === 'number' && Number.isFinite(d.precio) && d.precio >= 0 && d.precio <= 99999999.99)) errores.push('el precio debe ser un número entre 0 y 99999999.99');
  if (debeValidar(d, 'categoria_id', parcial) && !(Number.isInteger(d.categoria_id) && d.categoria_id > 0)) errores.push('categoria_id debe ser un entero positivo');
  if (debeValidar(d, 'disponible', parcial) && d.disponible !== undefined && typeof d.disponible !== 'boolean') errores.push('disponible debe ser booleano');
  if (errores.length) throw solicitudInvalida('Datos no válidos', errores);
}
async function verificarCategoria(id) {
  if (id === undefined) return;
  if (!await Categoria.findByPk(id)) throw solicitudInvalida(`La categoría ${id} no existe`);
}
export function listar(query = {}) {
  let categoria_id;
  if (query.categoria_id !== undefined) {
    categoria_id = Number(query.categoria_id);
    if (!Number.isInteger(categoria_id) || categoria_id < 1) throw solicitudInvalida('categoria_id debe ser un entero positivo');
  }
  let disponible;
  if (query.disponible !== undefined) {
    if (!['true', 'false'].includes(String(query.disponible))) throw solicitudInvalida('disponible debe ser true o false');
    disponible = String(query.disponible) === 'true';
  }
  return repo.listar({ q: query.q, categoria_id, disponible });
}
export async function obtener(id) { const producto = await repo.buscarPorId(id); if (!producto) throw noEncontrado('El producto'); return producto; }
export async function crear(body = {}) {
  const datos = soloCampos(body, CAMPOS); validar(datos); await verificarCategoria(datos.categoria_id); return repo.crear(datos);
}
export async function actualizar(id, body = {}) {
  await obtener(id); const datos = soloCampos(body, CAMPOS);
  if (!Object.keys(datos).length) throw solicitudInvalida('No se envió ningún campo para actualizar');
  validar(datos, true); await verificarCategoria(datos.categoria_id); return repo.actualizar(id, datos);
}
export async function eliminar(id) {
  await obtener(id);
  if (await DetallePedido.count({ where: { producto_id: id } })) throw conflicto('No se puede eliminar un producto con pedidos registrados; márcalo como no disponible');
  await repo.eliminar(id);
}
