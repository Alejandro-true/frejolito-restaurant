import * as service from '../services/mesa.service.js';
export async function listar(req, res) { res.json(await service.listar(req.query)); }
export async function obtener(req, res) { res.json(await service.obtener(Number(req.params.id))); }
export async function crear(req, res) {
  const creada = await service.crear(req.body);
  res.status(201).location(`/api/mesas/${creada.id}`).json(creada);
}
export async function actualizar(req, res) { res.json(await service.actualizar(Number(req.params.id), req.body)); }
export async function eliminar(req, res) { await service.eliminar(Number(req.params.id)); res.status(204).end(); }
export async function tablero(req, res) { res.json(await service.tablero()); }
