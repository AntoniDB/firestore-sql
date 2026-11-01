import type { DocumentoPlano } from "./valores";

/**
 * Puerto que toda fuente de datos implementa (emulador o producción).
 * La interfaz de usuario y los casos de uso solo conocen esta forma;
 * los adaptadores concretos viven en infraestructura/firestore (Fase 2).
 */
export type PaginaDocumentos = {
  documentos: DocumentoPlano[];
  /** Cursor opaco para la página siguiente (startAfter). null si no hay más. */
  cursorSiguiente: string | null;
  /** Documentos leídos para obtener esta página (cuentan para el costo en producción). */
  documentosLeidos: number;
};

export interface FuenteDeDatos {
  /** Colecciones raíz, o subcolecciones de un documento si se pasa su ruta. */
  listarColecciones(rutaDocumento?: string): Promise<string[]>;

  /** Página de documentos de una colección, ordenada por ID. */
  leerDocumentos(rutaColeccion: string, opciones: { limite: number; cursor?: string | null }): Promise<PaginaDocumentos>;

  /** Un documento por ruta, o null si no existe. */
  leerDocumento(rutaDocumento: string): Promise<DocumentoPlano | null>;

  /** Conteo agregado (count()) sin leer los documentos. */
  contar(rutaColeccion: string): Promise<number>;
}
