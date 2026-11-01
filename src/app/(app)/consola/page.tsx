import { Window } from "@/ui/win95";
import { PanelEstado } from "./panel-estado";

export const metadata = { title: "Consola · Firestore SQL" };

/**
 * Pantalla principal. En la Fase 1 solo muestra el estado del sistema.
 * Fases siguientes: árbol de colecciones (Fase 2), editor Monaco y resultados (Fase 3).
 */
export default function PaginaConsola() {
  return (
    <Window title="Consola" width="100%">
      <div className="pila" style={{ padding: 16 }}>
        <p>Fase 1: base segura. El explorador y el editor llegan en las fases 2 y 3.</p>
        <PanelEstado />
      </div>
    </Window>
  );
}
