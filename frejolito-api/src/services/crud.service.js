import { conflicto, noEncontrado, solicitudInvalida } from '../utils/http-error.js';
import { exigirEnum, exigirId, exigirNumero, exigirTexto } from '../utils/validacion.js';
import { soloCampos } from '../utils/campos.js';

export function crearServicio(repo, { recurso, campos, requeridos = [], textos = {}, numeros = {}, enums = {}, antesDeEliminar, preparar = (body) => body }) {
  return {
    listar: (query) => repo.listar(query),
    async obtener(id) { const fila = await repo.obtener(exigirId(id)); if (!fila) throw noEncontrado(recurso); return fila; },
    async crear(body = {}) {
      const datos = preparar(soloCampos(body, campos));
      for (const campo of requeridos) if (datos[campo] === undefined || datos[campo] === null) throw solicitudInvalida(`Falta el campo ${campo}`);
      for (const [campo, max] of Object.entries(textos)) if (datos[campo] !== undefined) datos[campo] = exigirTexto(datos[campo], campo, max);
      for (const [campo, opts] of Object.entries(numeros)) if (datos[campo] !== undefined) datos[campo] = exigirNumero(datos[campo], campo, opts);
      for (const [campo, opts] of Object.entries(enums)) if (datos[campo] !== undefined) datos[campo] = exigirEnum(datos[campo], campo, opts);
      for (const campo of ['activo', 'disponible']) if (datos[campo] !== undefined && typeof datos[campo] !== 'boolean') throw solicitudInvalida(`${campo} debe ser booleano`);
      return repo.crear(datos);
    },
    async actualizar(id, body = {}) {
      const clave = exigirId(id); const actual = await repo.obtener(clave);
      if (!actual) throw noEncontrado(recurso);
      const datos = preparar(soloCampos(body, campos), actual);
      for (const [campo, max] of Object.entries(textos)) if (datos[campo] !== undefined) datos[campo] = exigirTexto(datos[campo], campo, max);
      for (const [campo, opts] of Object.entries(numeros)) if (datos[campo] !== undefined) datos[campo] = exigirNumero(datos[campo], campo, opts);
      for (const [campo, opts] of Object.entries(enums)) if (datos[campo] !== undefined) datos[campo] = exigirEnum(datos[campo], campo, opts);
      for (const campo of ['activo', 'disponible']) if (datos[campo] !== undefined && typeof datos[campo] !== 'boolean') throw solicitudInvalida(`${campo} debe ser booleano`);
      if (!Object.keys(datos).length) throw conflicto('Envía al menos un campo editable');
      return repo.actualizar(clave, datos);
    },
    async eliminar(id) {
      const clave = exigirId(id); const actual = await repo.obtener(clave);
      if (!actual) throw noEncontrado(recurso);
      if (antesDeEliminar) await antesDeEliminar(actual);
      await repo.eliminar(clave);
      return { mensaje: `${recurso} eliminado correctamente` };
    }
  };
}
