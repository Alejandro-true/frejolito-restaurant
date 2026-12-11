import { controlador } from './crud.controller.js';
import { servicioUsuarios, servicioMesas, servicioCategorias, servicioProductos, autenticarPin, buscarProductos, tableroMesas } from '../services/recursos.service.js';
import { listar } from '../repositories/detallePedido.repository.js';
import { exigirEnum, exigirId } from '../utils/validacion.js';

export const usuariosController = controlador(servicioUsuarios);
export const mesasController = controlador(servicioMesas);
export const categoriasController = controlador(servicioCategorias);
export const productosController = controlador(servicioProductos);
export async function login(req,res) { res.json(await autenticarPin(req.body)); }
export async function obtenerTablero(req,res) { res.json(await tableroMesas()); }
export async function consultarProductos(req,res) { res.json(await buscarProductos(req.query)); }
export async function listarDetalle(req,res) {
  const q = { ...req.query };
  if (q.estado_cocina) exigirEnum(q.estado_cocina, 'estado_cocina', ['PENDIENTE','EN_PREPARACION','LISTO','ENTREGADO']);
  if (q.area_preparacion) exigirEnum(q.area_preparacion, 'area_preparacion', ['COCINA','BARRA']);
  if (q.pedido_id) q.pedido_id = exigirId(q.pedido_id, 'pedido_id');
  res.json(await listar(q));
}
