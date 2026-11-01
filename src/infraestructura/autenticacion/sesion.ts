import "server-only";
import { headers } from "next/headers";
import { entorno } from "@/compartido/config/entorno";
import { ErrorAplicacion } from "@/compartido/errores";
import { auth } from "./auth";

/**
 * Capa de acceso a la sesión (Data Access Layer).
 * Todo el código del servidor obtiene al usuario desde aquí, nunca desde argumentos del cliente.
 */
export type UsuarioActual = {
  id: string;
  nombre: string;
  correo: string;
  imagen: string | null;
};

/** Devuelve el usuario o null. Vuelve a comprobar el correo permitido en cada lectura. */
export async function obtenerUsuario(): Promise<UsuarioActual | null> {
  // headers() va primero: durante el prerender pospone la ejecución aquí,
  // antes de tocar la configuración (que exige variables de entorno).
  const cabeceras = await headers();
  const sesion = await auth().api.getSession({ headers: cabeceras });
  if (!sesion) return null;

  const correo = sesion.user.email.toLowerCase();
  if (correo !== entorno().CORREO_PERMITIDO) return null;

  return {
    id: sesion.user.id,
    nombre: sesion.user.name,
    correo,
    imagen: sesion.user.image ?? null,
  };
}

/** Igual que obtenerUsuario, pero lanza NO_AUTENTICADO si no hay sesión válida. */
export async function requerirUsuario(): Promise<UsuarioActual> {
  const usuario = await obtenerUsuario();
  if (!usuario) throw new ErrorAplicacion("NO_AUTENTICADO", "Tu sesión no es válida. Vuelve a ingresar.");
  return usuario;
}
