import { Op } from 'sequelize';
import { Categoria, DetallePedido, Mesa, Pedido, Producto, Usuario } from '../models/index.js';
import { plano } from '../utils/plano.js';

export const inclusionesPedido = [
  { model: Mesa, as: 'mesa' },
  { model: Usuario, as: 'mesero', attributes: ['id', 'nombre', 'rol'] },
  { model: DetallePedido, as: 'detalles', include: [{ model: Producto, as: 'producto', include: [{ model: Categoria, as: 'categoria' }] }] },
];
export async function listar({ estado, mesa_id, mesero_id, desde, hasta } = {}) {
  const where = {};
  if (estado) where.estado = estado;
  if (mesa_id) where.mesa_id = mesa_id;
  if (mesero_id) where.mesero_id = mesero_id;
  if (desde || hasta) {
    where.creado_en = {};
    if (desde) where.creado_en[Op.gte] = desde;
    if (hasta) where.creado_en[Op.lte] = hasta;
  }
  return (await Pedido.findAll({ where, include: inclusionesPedido, order: [['creado_en', 'DESC']] })).map(plano);
}
export async function buscarPorId(id, options = {}) { return plano(await Pedido.findByPk(id, { include: inclusionesPedido, ...options })); }
