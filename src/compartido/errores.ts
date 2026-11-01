/**
 * Errores de la app con un código estable y un mensaje en español apto para mostrar.
 * Cualquier otro error se considera interno y su detalle nunca se envía al navegador.
 */
export type CodigoError =
  | "NO_AUTENTICADO"
  | "NO_AUTORIZADO"
  | "DATOS_INVALIDOS"
  | "NO_ENCONTRADO"
  | "SOLO_LECTURA"
  | "ERROR_INTERNO";

export class ErrorAplicacion extends Error {
  constructor(
    public readonly codigo: CodigoError,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorAplicacion";
  }
}
