/**
 * Modelo de dominio de una conexión a Firestore.
 * No conoce Prisma ni Firestore: es la forma que usan aplicación y presentación.
 * La credencial nunca forma parte de este tipo (vive cifrada solo en infraestructura).
 */
export type TipoConexion = "EMULADOR" | "PRODUCCION";

/** Edición de la base Firestore. Decide qué adaptador de consultas se usa. */
export type EdicionFirestore = "STANDARD" | "ENTERPRISE" | "DESCONOCIDA";

export type Conexion = {
  id: string;
  nombre: string;
  tipo: TipoConexion;
  projectId: string;
  databaseId: string;
  edicion: EdicionFirestore;
  /** En PRODUCCION es true por defecto; las escrituras requieren desactivarlo por sesión. */
  soloLectura: boolean;
};

export const esProduccion = (c: Pick<Conexion, "tipo">) => c.tipo === "PRODUCCION";
