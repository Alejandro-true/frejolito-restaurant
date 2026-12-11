import { Op } from 'sequelize';
import { Mesa, Pedido, Usuario } from '../models/index.js';
import { plano } from '../utils/plano.js';

const incluir = [
  { model: Usuario, as: 'meseroAsignado', attributes: ['id', 'nombre', 'rol'] },
  { model: Pedido, as: 'pedidos', where: { estado: 'ABIERTO' }, required: false, attributes: ['id', 'estado', 'total', 'creado_en'] },
];
export async function listar({ q, estado } = {}) {
  const where = {};
  if (q) where[Op.or] = [{ numero: { [Op.iLike]: `%${q}%` } }, { estado: { [Op.iLike]: `%${q}%` } }];
  if (estado) where.estado = estado;
  return (await Mesa.findAll({ where, include: incluir, order: [['numero', 'ASC']] })).map(plano);
}
export async function buscarPorId(id) { return plano(await Mesa.findByPk(id, { include: incluir })); }
export async function crear(datos) { return plano(await Mesa.create(datos)); }
export async function actualizar(id, datos) {
  const mesa = await Mesa.findByPk(id);
  if (!mesa) return null;
  await mesa.update(datos);
  return buscarPorId(id);
}
export async function eliminar(id) { return (await Mesa.destroy({ where: { id } })) > 0; }
