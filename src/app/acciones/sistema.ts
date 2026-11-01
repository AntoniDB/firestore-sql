"use server";

import { z } from "zod";
import { obtenerEstadoSistema } from "@/aplicacion/sistema/obtener-estado";
import { accionProtegida } from "./proteger";

/**
 * Acciones de sistema. Sirven además como ejemplo de referencia del patrón:
 * archivo "use server" + accionProtegida + caso de uso en /aplicacion.
 */
export const consultarEstado = accionProtegida(z.undefined(), async (_entrada, { usuario }) =>
  obtenerEstadoSistema(usuario.id),
);
