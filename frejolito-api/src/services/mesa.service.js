import * as repo from '../repositories/mesa.repository.js';
import { Mesa, Pedido, Usuario } from '../models/index.js';
import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { debeValidar, soloCampos, textoValido } from '../utils/campos.js';

const CAMPOS = ['numero', 'capacidad', 'estado', 'mesero_asignado_id'];
const ESTADOS = ['LIBRE', 'OCUPADA', 'POR_COBRAR'];
function validar(d, parcial = false) {
  const errores = [];
  if (debeValidar(d, 'numero', parcial) && !(textoValido(d.numero) && d.numero.trim().length <= 10)) errores.push('el número de mesa es obligatorio y admite máximo 10 caracteres');
  if (debeValidar(d, 'capacidad', parcial) && !(Number.isInteger(d.capacidad) && d.capacidad >= 1 && d.capacidad <= 100)) errores.push('la capacidad debe ser un entero entre 1 y 100');
  if (debeValidar(d, 'estado', parcial) && d.estado !== undefined && !ESTADOS.includes(d.estado)) errores.push(`el estado debe ser: ${ESTADOS.join(', ')}`);
  if (debeValidar(d, 'mesero_asignado_id', parcial) && d.mesero_asignado_id !== undefined && d.mesero_asignado_id !== null && !(Number.isInteger(d.mesero_asignado_id) && d.mesero_asignado_id > 0)) errores.push('mesero_asignado_id debe ser un entero positivo o null');
  if (errores.length) throw solicitudInvalida('Datos no válidos', errores);
}
async function verificarMesero(id) {
  if (id == null) return;
  const usuario = await Usuario.findByPk(id);
  if (!usuario || !usuario.activo || usuario.rol !== 'MESERO') throw solicitudInvalida('mesero_asignado_id debe corresponder a un mesero activo');
}
export function listar({ q, estado } = {}) { if (estado && !ESTADOS.includes(estado)) throw solicitudInvalida(`el estado debe ser: ${ESTADOS.join(', ')}`); return repo.listar({ q, estado }); }
export async function obtener(id) { const mesa = await repo.buscarPorId(id); if (!mesa) throw noEncontrado('La mesa'); return mesa; }
export async function tablero() {
  const mesas = await repo.listar();
  return mesas.map((mesa) => ({ ...mesa, pedido_abierto: mesa.pedidos?.find((pedido) => pedido.estado === 'ABIERTO') ?? null }));
}
export async function crear(body = {}) { const datos = soloCampos(body, CAMPOS); validar(datos); await verificarMesero(datos.mesero_asignado_id); return repo.crear(datos); }
export async function actualizar(id, body = {}) {
  const actual = await obtener(id); const datos = soloCampos(body, CAMPOS);
  if (!Object.keys(datos).length) throw solicitudInvalida('No se envió ningún campo para actualizar');
  validar(datos, true); await verificarMesero(datos.mesero_asignado_id);
  if (datos.estado && datos.estado !== actual.estado && await Pedido.count({ where: { mesa_id: id, estado: 'ABIERTO' } })) throw conflicto('El estado de una mesa con pedido abierto se actualiza al cerrar la cuenta');
  return repo.actualizar(id, datos);
}
export async function eliminar(id) {
  await obtener(id);
  if (await Pedido.count({ where: { mesa_id: id } })) throw conflicto('No se puede eliminar una mesa que tiene pedidos registrados');
  await repo.eliminar(id);
}
