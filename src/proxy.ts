import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Chequeo OPTIMISTA: solo mira si existe la cookie de sesión para redirigir rápido a /ingresar.
 * NO es una barrera de seguridad (la cookie podría ser falsa o estar vencida).
 * La verificación real ocurre en el servidor: obtenerUsuario() y accionProtegida().
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/ingresar", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Todo excepto: endpoints de Better Auth, la página de ingreso y archivos estáticos.
  matcher: ["/((?!api/auth|ingresar|_next/static|_next/image|favicon.ico).*)"],
};
