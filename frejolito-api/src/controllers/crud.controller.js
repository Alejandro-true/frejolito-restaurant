export const controlador = (servicio) => ({
  listar: async (req, res) => res.json(await servicio.listar({ q: req.query.q, filtros: req.query.activo !== undefined ? { activo: req.query.activo === 'true' } : {} })),
  obtener: async (req, res) => res.json(await servicio.obtener(req.params.id)),
  crear: async (req, res) => res.status(201).json(await servicio.crear(req.body)),
  actualizar: async (req, res) => res.json(await servicio.actualizar(req.params.id, req.body)),
  eliminar: async (req, res) => res.json(await servicio.eliminar(req.params.id)),
});
