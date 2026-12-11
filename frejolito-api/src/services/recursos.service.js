import { Op } from 'sequelize';
import { Categoria, DetallePedido, Mesa, Pedido, Producto, Usuario } from '../models/index.js';
import { conflicto, solicitudInvalida } from '../utils/http-error.js';
import { exigirId } from '../utils/validacion.js';
import { crearServicio } from './crud.service.js';
import * as usuarios from '../repositories/usuario.repository.js';
import * as mesas from '../repositories/mesa.repository.js';
import * as categorias from '../repositories/categoria.repository.js';
import * as productos from '../repositories/producto.repository.js';

export const servicioUsuarios = crearServicio(usuarios, {
  recurso: 'Usuario', campos: ['nombre', 'pin_acceso', 'rol', 'activo'], requeridos: ['nombre', 'pin_acceso', 'rol'],
  textos: { nombre: 100 }, enums: { rol: ['MESERO', 'COCINA', 'CAJA', 'ADMIN'] },
  preparar: (d) => { if (d.pin_acceso !== undefined && !/^\d{4,6}$/.test(d.pin_acceso)) throw conflicto('pin_acceso debe tener entre 4 y 6 dígitos'); return d; },
  antesDeEliminar: async (u) => { if (await Pedido.count({ where: { mesero_id: u.id } })) throw conflicto('No se puede eliminar un usuario con pedidos registrados'); }
});
export const servicioMesas = crearServicio(mesas, {
  recurso: 'Mesa', campos: ['numero', 'capacidad', 'estado', 'mesero_asignado_id'], requeridos: ['numero', 'capacidad'],
  textos: { numero: 10 }, numeros: { capacidad: { minimo: 1, maximo: 100, entero: true }, mesero_asignado_id: { minimo: 1, entero: true } },
  enums: { estado: ['LIBRE', 'OCUPADA', 'POR_COBRAR'] },
  antesDeEliminar: async (m) => { if (await Pedido.count({ where: { mesa_id: m.id } })) throw conflicto('No se puede eliminar una mesa con pedidos registrados'); }
});
export const servicioCategorias = crearServicio(categorias, {
  recurso: 'Categoría', campos: ['nombre', 'area_preparacion'], requeridos: ['nombre'], textos: { nombre: 50 },
  enums: { area_preparacion: ['COCINA', 'BARRA'] },
  antesDeEliminar: async (c) => { if (await Producto.count({ where: { categoria_id: c.id } })) throw conflicto('No se puede eliminar una categoría que tiene productos'); }
});
export const servicioProductos = crearServicio(productos, {
  recurso: 'Producto', campos: ['nombre', 'descripcion', 'precio', 'disponible', 'categoria_id'], requeridos: ['nombre', 'precio', 'categoria_id'],
  textos: { nombre: 100 }, numeros: { precio: { minimo: 0, maximo: 99999999.99 }, categoria_id: { minimo: 1, entero: true } },
  antesDeEliminar: async (p) => { if (await DetallePedido.count({ where: { producto_id: p.id } })) throw conflicto('No se puede eliminar un producto incluido en pedidos; márcalo como no disponible'); }
});

export async function autenticarPin({ pin_acceso } = {}) {
  if (typeof pin_acceso !== 'string' || !/^\d{4,6}$/.test(pin_acceso)) throw conflicto('PIN inválido');
  const usuario = await Usuario.findOne({ where: { pin_acceso, activo: true }, attributes: ['id', 'nombre', 'rol', 'activo'] });
  if (!usuario) throw conflicto('PIN incorrecto o usuario inactivo');
  return usuario;
}
export async function tableroMesas() {
  const all = await mesas.listar();
  return all.map((mesa) => ({ ...mesa, pedido_abierto: mesa.pedidos?.find((p) => p.estado === 'ABIERTO') ?? null }));
}

// Limita la búsqueda de productos al menú disponible y admite filtrar por categoría.
export async function buscarProductos({ q = '', categoria_id, disponible } = {}) {
  const where = {};
  if (disponible !== undefined) where.disponible = disponible === 'true';
  if (categoria_id) where.categoria_id = exigirId(categoria_id, 'categoria_id');
  if (q) where[Op.or] = [{ nombre: { [Op.iLike]: `%${q}%` } }, { descripcion: { [Op.iLike]: `%${q}%` } }];
  return Producto.findAll({ where, include: [{ model: Categoria, as: 'categoria' }], order: [['nombre', 'ASC']] });
}
