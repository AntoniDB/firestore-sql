import "server-only";
import type { z } from "zod";
import { ErrorAplicacion } from "@/compartido/errores";
import { exito, fallo, type Resultado } from "@/compartido/resultado";
import { requerirUsuario, type UsuarioActual } from "@/infraestructura/autenticacion/sesion";

/**
 * Envoltorio obligatorio para TODA server action.
 *
 * Una server action es un endpoint POST público: cualquiera puede llamarla sin pasar por la UI.
 * Por eso, cada llamada:
 *   1. Verifica la sesión en el servidor (no confía en nada que envíe el cliente).
 *   2. Valida la entrada con Zod.
 *   3. Ejecuta el caso de uso.
 *   4. Devuelve un Resultado plano; los errores internos nunca exponen su detalle.
 *
 * Uso (en un archivo con "use server"):
 *   export const renombrarConexion = accionProtegida(
 *     z.object({ id: z.string(), nombre: z.string().min(1) }),
 *     async ({ id, nombre }, { usuario }) => renombrar(usuario.id, id, nombre),
 *   );
 */
export type ContextoAccion = { usuario: UsuarioActual };

export function accionProtegida<Esquema extends z.ZodType, Salida>(
  esquema: Esquema,
  manejador: (entrada: z.output<Esquema>, contexto: ContextoAccion) => Promise<Salida>,
): (entrada: z.input<Esquema>) => Promise<Resultado<Salida>> {
  return async (entrada) => {
    try {
      const usuario = await requerirUsuario();

      const validacion = esquema.safeParse(entrada);
      if (!validacion.success) {
        const campos: Record<string, string[]> = {};
        for (const issue of validacion.error.issues) {
          const clave = issue.path.join(".") || "_";
          (campos[clave] ??= []).push(issue.message);
        }
        return fallo("DATOS_INVALIDOS", "Los datos enviados no son válidos.", campos);
      }

      return exito(await manejador(validacion.data, { usuario }));
    } catch (error) {
      if (error instanceof ErrorAplicacion) return fallo(error.codigo, error.message);
      console.error("[accionProtegida] error interno", error);
      return fallo("ERROR_INTERNO", "Ocurrió un error inesperado.");
    }
  };
}
