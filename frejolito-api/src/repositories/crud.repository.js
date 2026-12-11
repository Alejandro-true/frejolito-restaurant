import { Op } from 'sequelize';
import { plano } from '../utils/plano.js';

export function crearRepositorio(Model, { search = [], includes = [], order = [['id', 'ASC']] } = {}) {
  return {
    async listar({ q, filtros = {} } = {}) {
      const where = { ...filtros };
      if (q && search.length) where[Op.or] = search.map((campo) => ({ [campo]: { [Op.iLike]: `%${q}%` } }));
      return (await Model.findAll({ where, include: includes, order })).map(plano);
    },
    async obtener(id, options = {}) { return plano(await Model.findByPk(id, { include: includes, ...options })); },
    async crear(datos, options = {}) { return plano(await Model.create(datos, options)); },
    async actualizar(id, datos, options = {}) {
      const fila = await Model.findByPk(id, options);
      if (!fila) return null;
      await fila.update(datos, options);
      return plano(fila);
    },
    async eliminar(id, options = {}) {
      const fila = await Model.findByPk(id, options);
      if (!fila) return false;
      await fila.destroy(options);
      return true;
    },
  };
}
