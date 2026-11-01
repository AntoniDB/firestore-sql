import "server-only";
import { db } from "@/infraestructura/persistencia/prisma";

export type EstadoSistema = {
  baseDeDatos: "ok";
  conexionesRegistradas: number;
  consultadoEn: Date;
};

/**
 * Caso de uso: comprobar que el almacén de la app responde.
 * Recibe el id del usuario ya verificado; nunca lo toma del cliente.
 */
export async function obtenerEstadoSistema(usuarioId: string): Promise<EstadoSistema> {
  const conexionesRegistradas = await db().conexion.count({ where: { usuarioId } });
  return { baseDeDatos: "ok", conexionesRegistradas, consultadoEn: new Date() };
}
