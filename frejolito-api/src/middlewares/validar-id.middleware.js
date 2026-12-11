// Rechaza ids que no sean enteros positivos antes de llegar al controlador
export function validarParametroId(parametro = 'id') {
  return function validar(req, res, next) {
    const id = Number(req.params[parametro]);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: `${parametro} debe ser un entero positivo` });
    }
    next();
  };
}

export function validarId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo' });
  }
  next();
}
