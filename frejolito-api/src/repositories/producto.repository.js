import { Op } from 'sequelize';
import { Categoria, Producto } from '../models/index.js';
import { plano } from '../utils/plano.js';

const incluir = [{ model: Categoria, as: 'categoria' }];
export async function listar({ q, categoria_id, disponible } = {}) {
  const where = {};
  if (q) where[Op.or] = [{ nombre: { [Op.iLike]: `%${q}%` } }, { descripcion: { [Op.iLike]: `%${q}%` } }];
  if (categoria_id) where.categoria_id = categoria_id;
  if (disponible !== undefined) where.disponible = disponible;
  return (await Producto.findAll({ where, include: incluir, order: [['nombre', 'ASC']] })).map(plano);
}
export async function buscarPorId(id) { return plano(await Producto.findByPk(id, { include: incluir })); }
export async function crear(datos) { return plano(await Producto.create(datos)); }
export async function actualizar(id, datos) {
  const producto = await Producto.findByPk(id);
  if (!producto) return null;
  await producto.update(datos);
  return buscarPorId(id);
}
export async function eliminar(id) { return (await Producto.destroy({ where: { id } })) > 0; }
