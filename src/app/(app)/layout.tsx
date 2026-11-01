import { Suspense } from "react";
import { Taskbar } from "@/ui/win95";
import { BarraUsuario } from "./barra-usuario";

/**
 * Marco de todas las pantallas privadas.
 *
 * Con Cache Components, leer la sesión fuera de un <Suspense> es error de compilación.
 * Por eso el layout no lee la sesión: lo hace <BarraUsuario> dentro de su propio límite,
 * y redirige a /ingresar si no hay sesión válida. Cada página y cada server action
 * vuelve a verificar la sesión por su cuenta (ver docs/seguridad.md).
 *
 * El reloj del Taskbar de win95ui usa `new Date()` al renderizar; Next.js 16 exige
 * que eso quede dentro de un <Suspense> (ver docs/componentes.md, "Pendientes en win95ui").
 */
export default function LayoutPrivado({ children }: LayoutProps<"/">) {
  return (
    <div className="escritorio">
      <main className="escritorio-contenido">{children}</main>
      <Suspense fallback={<Taskbar startLabel="Firestore SQL" showClock={false} />}>
        <Taskbar startLabel="Firestore SQL" showClock>
          <Suspense fallback={<span className="texto-secundario">Verificando sesión…</span>}>
            <BarraUsuario />
          </Suspense>
        </Taskbar>
      </Suspense>
    </div>
  );
}
