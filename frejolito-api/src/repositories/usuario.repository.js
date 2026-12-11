import { Op } from 'sequelize';
import { Usuario } from '../models/index.js';
import { plano } from '../utils/plano.js';

export async function listar({ q, rol, activo } = {}) {
  const where = {};
  if (q) where[Op.or] = [{ nombre: { [Op.iLike]: `%${q}%` } }, { rol: { [Op.iLike]: `%${q}%` } }];
  if (rol) where.rol = rol;
  if (activo !== undefined) where.activo = activo;
  return (await Usuario.findAll({ where, attributes: { exclude: ['pin_acceso'] }, order: [['nombre', 'ASC']] })).map(plano);
}
export async function buscarPorId(id) { return plano(await Usuario.findByPk(id, { attributes: { exclude: ['pin_acceso'] } })); }
export async function buscarPorPin(pin_acceso) { return Usuario.findOne({ where: { pin_acceso, activo: true }, attributes: ['id', 'nombre', 'rol', 'activo'] }); }
export async function crear(datos) { const usuario = await Usuario.create(datos); return buscarPorId(usuario.id); }
export async function actualizar(id, datos) {
  const usuario = await Usuario.findByPk(id);
  if (!usuario) return null;
  await usuario.update(datos);
  return buscarPorId(id);
}
export async function eliminar(id) { return (await Usuario.destroy({ where: { id } })) > 0; }
