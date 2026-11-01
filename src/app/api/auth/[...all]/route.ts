import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/infraestructura/autenticacion/auth";

/**
 * Endpoints de Better Auth (login con Google, callback OAuth, cierre de sesión).
 * Es la única ruta HTTP de la app: el callback de OAuth necesita una URL fija.
 * Todo lo demás se hace con server actions.
 */
export const { GET, POST } = toNextJsHandler((request) => auth().handler(request));
