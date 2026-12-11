import { solicitudInvalida } from './http-error.js';

export const esId = (valor) => Number.isInteger(Number(valor)) && Number(valor) > 0;
export function exigirId(valor, campo = 'id') {
  if (!esId(valor)) throw solicitudInvalida(`${campo} debe ser un entero positivo`);
  return Number(valor);
}
export function exigirTexto(valor, campo, max = 255, { opcional = false } = {}) {
  if (opcional && (valor === undefined || valor === null)) return valor;
  if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > max) {
    throw solicitudInvalida(`${campo} debe ser un texto de 1 a ${max} caracteres`);
  }
  return valor.trim();
}
export function exigirNumero(valor, campo, { minimo = 0, maximo = Infinity, entero = false } = {}) {
  const numero = Number(valor);
  if (valor === '' || valor === null || valor === undefined || !Number.isFinite(numero) || numero < minimo || numero > maximo || (entero && !Number.isInteger(numero))) {
    throw solicitudInvalida(`${campo} no es válido`);
  }
  return numero;
}
export function exigirEnum(valor, campo, opciones) {
  if (!opciones.includes(valor)) throw solicitudInvalida(`${campo} debe ser uno de: ${opciones.join(', ')}`);
  return valor;
}
