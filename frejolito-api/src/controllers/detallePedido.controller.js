import * as service from '../services/pedidos.service.js';
import { listar as listarDetalles } from '../repositories/detallePedido.repository.js';
import { exigirEnum, exigirId } from '../utils/validacion.js';

export async function cocina(req, res) { res.json(await service.listarCocina(req.query)); }
export async function cambiarEstado(req, res) { res.json(await service.cambiarEstadoDetalle(Number(req.params.detalleId), req.body.estado_cocina)); }
export async function listar(req, res) {
  const query = { ...req.query };
  if (query.estado_cocina) exigirEnum(query.estado_cocina, 'estado_cocina', ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO']);
  if (query.area_preparacion) exigirEnum(query.area_preparacion, 'area_preparacion', ['COCINA', 'BARRA']);
  if (query.pedido_id) query.pedido_id = exigirId(query.pedido_id, 'pedido_id');
  res.json(await listarDetalles(query));
}
