import type { CodigoError } from "./errores";

/**
 * Forma de toda respuesta de una server action.
 * Solo objetos planos: viajan al navegador sin serialización propia.
 */
export type Resultado<T> =
  | { ok: true; datos: T }
  | { ok: false; error: { codigo: CodigoError; mensaje: string; campos?: Record<string, string[]> } };

export const exito = <T>(datos: T): Resultado<T> => ({ ok: true, datos });

export const fallo = (
  codigo: CodigoError,
  mensaje: string,
  campos?: Record<string, string[]>,
): Resultado<never> => ({ ok: false, error: { codigo, mensaje, ...(campos ? { campos } : {}) } });
