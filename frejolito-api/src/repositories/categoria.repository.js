import { Op } from 'sequelize';
import { Categoria } from '../models/index.js';
import { plano } from '../utils/plano.js';

export async function listar({ q, area_preparacion } = {}) {
  const where = {};
  if (q) where.nombre = { [Op.iLike]: `%${q}%` };
  if (area_preparacion) where.area_preparacion = area_preparacion;
  return (await Categoria.findAll({ where, order: [['nombre', 'ASC']] })).map(plano);
}
export async function buscarPorId(id) { return plano(await Categoria.findByPk(id)); }
export async function crear(datos) { return plano(await Categoria.create(datos)); }
export async function actualizar(id, datos) {
  const categoria = await Categoria.findByPk(id);
  if (!categoria) return null;
  await categoria.update(datos);
  return plano(categoria);
}
export async function eliminar(id) { return (await Categoria.destroy({ where: { id } })) > 0; }
