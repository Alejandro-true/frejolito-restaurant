import { Op } from 'sequelize';
import { sequelize } from '../config/db.js';
import { Categoria, DetallePedido, Mesa, Pedido, Producto, Usuario } from '../models/index.js';
import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { exigirEnum, exigirId, exigirNumero, exigirTexto } from '../utils/validacion.js';

const include = [
  { model: Mesa, as: 'mesa' },
  { model: Usuario, as: 'mesero', attributes: ['id', 'nombre', 'rol'] },
  { model: DetallePedido, as: 'detalles', include: [{ model: Producto, as: 'producto', include: [{ model: Categoria, as: 'categoria' }] }] },
];
const recalcular = async (pedido, transaction) => {
  const filas = await DetallePedido.findAll({ where: { pedido_id: pedido.id }, attributes: ['cantidad', 'precio_unitario'], transaction });
  const total = filas.reduce((s, x) => s + Number(x.cantidad) * Number(x.precio_unitario), 0);
  await pedido.update({ total: total.toFixed(2) }, { transaction });
  return total;
};
const obtenerPedido = async (id, options = {}) => {
  const p = await Pedido.findByPk(exigirId(id), options);
  if (!p) throw noEncontrado('Pedido');
  return p;
};
function validarItems(items) {
  if (!Array.isArray(items) || !items.length) throw solicitudInvalida('items debe incluir al menos un producto');
  return items.map((i, n) => ({ producto_id: exigirId(i?.producto_id, `items[${n}].producto_id`), cantidad: exigirNumero(i?.cantidad ?? 1, `items[${n}].cantidad`, { minimo: 1, maximo: 1000, entero: true }), notas: i?.notas == null || i.notas === '' ? '' : exigirTexto(i.notas, `items[${n}].notas`, 255) }));
}

export async function listarPedidos({ estado, mesa_id, mesero_id, desde, hasta } = {}) {
  const where = {};
  if (estado) where.estado = exigirEnum(estado, 'estado', ['ABIERTO', 'PAGADO', 'CANCELADO']);
  if (mesa_id) where.mesa_id = exigirId(mesa_id, 'mesa_id');
  if (mesero_id) where.mesero_id = exigirId(mesero_id, 'mesero_id');
  if (desde || hasta) {
    where.creado_en = {};
    if (desde) { const d = new Date(desde); if (Number.isNaN(d.valueOf())) throw solicitudInvalida('desde debe ser una fecha válida'); where.creado_en[Op.gte] = d; }
    if (hasta) { const d = new Date(hasta); if (Number.isNaN(d.valueOf())) throw solicitudInvalida('hasta debe ser una fecha válida'); where.creado_en[Op.lte] = d; }
  }
  return Pedido.findAll({ where, include, order: [['creado_en', 'DESC']] });
}
export async function obtenerPedidoCompleto(id) { const p = await obtenerPedido(id); return Pedido.findByPk(p.id, { include }); }

export async function crearPedido(body = {}) {
  const mesa_id = exigirId(body.mesa_id, 'mesa_id');
  const mesero_id = exigirId(body.mesero_id, 'mesero_id');
  const items = validarItems(body.items);
  return sequelize.transaction(async (transaction) => {
    const mesa = await Mesa.findByPk(mesa_id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!mesa) throw noEncontrado('Mesa');
    if (mesa.estado !== 'LIBRE') throw conflicto('La mesa no está libre');
    const mesero = await Usuario.findByPk(mesero_id, { transaction });
    if (!mesero || !mesero.activo || mesero.rol !== 'MESERO') throw solicitudInvalida('mesero_id debe corresponder a un mesero activo');
    const ids = [...new Set(items.map((i) => i.producto_id))];
    const productos = await Producto.findAll({ where: { id: ids, disponible: true }, transaction });
    if (productos.length !== ids.length) throw solicitudInvalida('Uno o más productos no existen o no están disponibles');
    const porId = new Map(productos.map((p) => [p.id, p]));
    const pedido = await Pedido.create({ mesa_id, mesero_id, estado: 'ABIERTO', total: 0 }, { transaction });
    await DetallePedido.bulkCreate(items.map((i) => ({ pedido_id: pedido.id, producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: porId.get(i.producto_id).precio, notas: i.notas, estado_cocina: 'PENDIENTE' })), { transaction });
    await recalcular(pedido, transaction);
    await mesa.update({ estado: 'OCUPADA', mesero_asignado_id: mesero_id }, { transaction });
    return Pedido.findByPk(pedido.id, { include, transaction });
  });
}

export async function agregarItems(id, body = {}) {
  const items = validarItems(body.items);
  return sequelize.transaction(async (transaction) => {
    const pedido = await obtenerPedido(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (pedido.estado !== 'ABIERTO') throw conflicto('Solo se pueden modificar pedidos abiertos');
    const ids = [...new Set(items.map((i) => i.producto_id))];
    const prods = await Producto.findAll({ where: { id: ids, disponible: true }, transaction });
    if (prods.length !== ids.length) throw solicitudInvalida('Uno o más productos no existen o no están disponibles');
    const map = new Map(prods.map((p) => [p.id, p]));
    await DetallePedido.bulkCreate(items.map((i) => ({ pedido_id: pedido.id, producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: map.get(i.producto_id).precio, notas: i.notas, estado_cocina: 'PENDIENTE' })), { transaction });
    await recalcular(pedido, transaction);
    return Pedido.findByPk(pedido.id, { include, transaction });
  });
}
export async function actualizarCantidad(id, detalleId, body = {}) {
  const cantidad = exigirNumero(body.cantidad, 'cantidad', { minimo: 1, maximo: 1000, entero: true });
  return sequelize.transaction(async (transaction) => {
    const pedido = await obtenerPedido(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (pedido.estado !== 'ABIERTO') throw conflicto('Solo se pueden modificar pedidos abiertos');
    const detalle = await DetallePedido.findOne({ where: { id: exigirId(detalleId, 'detalle_id'), pedido_id: pedido.id }, transaction, lock: transaction.LOCK.UPDATE });
    if (!detalle) throw noEncontrado('Detalle de pedido');
    if (detalle.estado_cocina !== 'PENDIENTE') throw conflicto('Solo se puede cambiar la cantidad de un producto pendiente');
    await detalle.update({ cantidad }, { transaction }); await recalcular(pedido, transaction);
    return Pedido.findByPk(pedido.id, { include, transaction });
  });
}
export async function eliminarDetalle(id, detalleId) {
  return sequelize.transaction(async (transaction) => {
    const pedido = await obtenerPedido(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (pedido.estado !== 'ABIERTO') throw conflicto('Solo se pueden modificar pedidos abiertos');
    const detalle = await DetallePedido.findOne({ where: { id: exigirId(detalleId, 'detalle_id'), pedido_id: pedido.id }, transaction });
    if (!detalle) throw noEncontrado('Detalle de pedido');
    if (detalle.estado_cocina !== 'PENDIENTE') throw conflicto('No se puede eliminar un producto que ya entró a preparación');
    await detalle.destroy({ transaction }); await recalcular(pedido, transaction);
    return Pedido.findByPk(pedido.id, { include, transaction });
  });
}
export async function cambiarEstadoPedido(id, estado) {
  exigirEnum(estado, 'estado', ['PAGADO', 'CANCELADO']);
  return sequelize.transaction(async (transaction) => {
    const pedido = await obtenerPedido(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (pedido.estado !== 'ABIERTO') throw conflicto('El pedido ya fue cerrado');
    const mesa = await Mesa.findByPk(pedido.mesa_id, { transaction, lock: transaction.LOCK.UPDATE });
    await pedido.update({ estado, cerrado_en: new Date() }, { transaction });
    const sigueAbierto = await Pedido.count({ where: { mesa_id: mesa.id, estado: 'ABIERTO', id: { [Op.ne]: pedido.id } }, transaction });
    if (!sigueAbierto) await mesa.update({ estado: estado === 'PAGADO' ? 'LIBRE' : 'LIBRE', mesero_asignado_id: null }, { transaction });
    return Pedido.findByPk(pedido.id, { include, transaction });
  });
}

export async function cambiarEstadoDetalle(id, estado_cocina) {
  exigirEnum(estado_cocina, 'estado_cocina', ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO']);
  const transiciones = { PENDIENTE: ['EN_PREPARACION'], EN_PREPARACION: ['LISTO'], LISTO: ['ENTREGADO'], ENTREGADO: [] };
  return sequelize.transaction(async (transaction) => {
    const detalle = await DetallePedido.findByPk(exigirId(id), { transaction, lock: { level: transaction.LOCK.UPDATE, of: DetallePedido }, include: [{ model: Pedido, as: 'pedido' }] });
    if (!detalle) throw noEncontrado('Detalle de pedido');
    if (detalle.pedido.estado !== 'ABIERTO') throw conflicto('El pedido ya está cerrado');
    if (!transiciones[detalle.estado_cocina].includes(estado_cocina)) throw conflicto(`Transición no permitida desde ${detalle.estado_cocina}`);
    await detalle.update({ estado_cocina }, { transaction });
    return DetallePedido.findByPk(detalle.id, { transaction, include: [{ model: Pedido, as: 'pedido', attributes: ['id', 'estado', 'mesa_id'] }, { model: Producto, as: 'producto', include: [{ model: Categoria, as: 'categoria' }] }] });
  });
}
export async function listarCocina(query = {}) {
  const where = { estado: 'ABIERTO' };
  const dWhere = {};
  if (query.estado_cocina) dWhere.estado_cocina = exigirEnum(query.estado_cocina, 'estado_cocina', ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO']);
  const cWhere = {};
  if (query.area_preparacion) cWhere.area_preparacion = exigirEnum(query.area_preparacion, 'area_preparacion', ['COCINA', 'BARRA']);
  return DetallePedido.findAll({
    where: dWhere, include: [
      { model: Pedido, as: 'pedido', where, attributes: ['id', 'estado', 'mesa_id', 'creado_en'], include: [{ model: Mesa, as: 'mesa', attributes: ['id', 'numero'] }] },
      { model: Producto, as: 'producto', include: [{ model: Categoria, as: 'categoria', where: cWhere }] },
    ], order: [['creado_en', 'ASC']]
  });
}
