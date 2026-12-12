import * as service from '../services/pedidos.service.js';
export async function listar(req, res) { res.json(await service.listarPedidos(req.query)); }
export async function obtener(req, res) { res.json(await service.obtenerPedidoCompleto(Number(req.params.id))); }
export async function crear(req, res) {
  const creado = await service.crearPedido(req.body);
  res.status(201).location(`/api/pedidos/${creado.id}`).json(creado);
}
export async function agregarItems(req, res) {
  const actualizado = await service.agregarItems(Number(req.params.id), req.body);
  res.status(201).json(actualizado);
}
export async function cambiarCantidad(req, res) { res.json(await service.actualizarCantidad(Number(req.params.id), Number(req.params.detalleId), req.body)); }
export async function eliminarDetalle(req, res) { res.json(await service.eliminarDetalle(Number(req.params.id), Number(req.params.detalleId))); }
export async function cambiarEstado(req, res) { res.json(await service.cambiarEstadoPedido(Number(req.params.id), req.body.estado)); }
export async function cocina(req, res) {
  res.json(await service.listarCocina(req.query));
}

export async function cambiarEstadoDetalle(req, res) {
  res.json(
    await service.cambiarEstadoDetalle(
      Number(req.params.detalleId),
      req.body.estado_cocina
    )
  );
}