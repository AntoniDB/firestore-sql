import { BotonIngresar } from "./boton-ingresar";

export const metadata = { title: "Ingresar · Firestore SQL" };

/** Página pública. No lee la sesión, así que se prerenderiza completa. */
export default function PaginaIngresar() {
  return (
    <main className="centrado">
      <BotonIngresar />
    </main>
  );
}
