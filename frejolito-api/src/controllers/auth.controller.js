import * as service from '../services/usuario.service.js';
export async function login(req, res) { res.json(await service.autenticarPin(req.body)); }
