/**
 * Valores de un documento tal como viajan entre servidor y navegador.
 *
 * Las server actions no pueden enviar instancias de clases de Firestore.
 * React sí acepta Date, Uint8Array, arreglos y objetos planos, así que el mapeo es mínimo:
 *
 *   Timestamp          → Date
 *   GeoPoint           → { tipo: "geopunto", latitud, longitud }
 *   DocumentReference  → { tipo: "referencia", ruta }
 *   Bytes              → Uint8Array
 *   Map / Array / primitivos → igual
 *
 * El mapeo concreto (ida y vuelta) vive en infraestructura/mapeo (Fase 2).
 */
export type GeoPuntoPlano = { tipo: "geopunto"; latitud: number; longitud: number };
export type ReferenciaPlana = { tipo: "referencia"; ruta: string };

export type ValorPlano =
  | null
  | boolean
  | number
  | string
  | Date
  | Uint8Array
  | GeoPuntoPlano
  | ReferenciaPlana
  | ValorPlano[]
  | { [campo: string]: ValorPlano };

export type DocumentoPlano = {
  /** ID del documento; en el lenguaje SQL se expone como la columna `_id`. */
  _id: string;
  /** Ruta completa, p. ej. "clientes/abc/pedidos/x1". */
  _ruta: string;
  campos: Record<string, ValorPlano>;
};
