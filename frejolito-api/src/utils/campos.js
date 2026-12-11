// Deja en el objeto solo los campos permitidos (evita que el cliente envíe id u otros campos).
// Ejemplo: soloCampos({ id: 9, nombre: 'A', x: 1 }, ['nombre']) -> { nombre: 'A' }
export const soloCampos = (datos = {}, permitidos = []) =>
  Object.fromEntries(Object.entries(datos).filter(([campo]) => permitidos.includes(campo)));

// true si el valor es texto con contenido (no vacío ni solo espacios)
export const textoValido = (valor) => typeof valor === 'string' && valor.trim().length > 0;

// En una actualización parcial (PUT) solo se valida el campo si llegó en el body
export const debeValidar = (datos, campo, parcial) => !parcial || datos[campo] !== undefined;
