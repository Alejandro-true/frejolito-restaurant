import { Categoria, DetallePedido, Mesa, Pedido, Producto } from '../models/index.js';
import { plano } from '../utils/plano.js';

export async function listar({ estado_cocina, area_preparacion, pedido_id } = {}) {
  const where = {};
  if (estado_cocina) where.estado_cocina = estado_cocina;
  if (pedido_id) where.pedido_id = pedido_id;
  const categoriaWhere = area_preparacion ? { area_preparacion } : undefined;
  const filas = await DetallePedido.findAll({
    where,
    include: [
      { model: Pedido, as: 'pedido', attributes: ['id', 'estado', 'mesa_id', 'creado_en'], include: [{ model: Mesa, as: 'mesa', attributes: ['id', 'numero'] }] },
      { model: Producto, as: 'producto', include: [{ model: Categoria, as: 'categoria', ...(categoriaWhere ? { where: categoriaWhere } : {}) }] },
    ],
    order: [['creado_en', 'ASC']],
  });
  return filas.map(plano);
}
