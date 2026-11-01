"use client";

import { useState, useTransition } from "react";
import { consultarEstado } from "@/app/acciones/sistema";
import type { EstadoSistema } from "@/aplicacion/sistema/obtener-estado";
import { Button, GroupBox } from "@/ui/win95";

/** Llama a una server action protegida y muestra el resultado. Ejemplo del flujo completo. */
export function PanelEstado() {
  const [pendiente, iniciar] = useTransition();
  const [estado, setEstado] = useState<EstadoSistema | null>(null);
  const [error, setError] = useState<string | null>(null);

  function comprobar() {
    iniciar(async () => {
      const resultado = await consultarEstado(undefined);
      if (resultado.ok) {
        setEstado(resultado.datos);
        setError(null);
      } else {
        setEstado(null);
        setError(resultado.error.mensaje);
      }
    });
  }

  return (
    <GroupBox label="Estado del sistema">
      <div className="pila" style={{ padding: 8 }}>
        <Button onClick={comprobar} disabled={pendiente}>
          {pendiente ? "Comprobando…" : "Comprobar base de datos"}
        </Button>
        {estado && (
          <p>
            PostgreSQL responde. Conexiones registradas: {estado.conexionesRegistradas}. (
            {estado.consultadoEn.toLocaleTimeString("es-PE")})
          </p>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </GroupBox>
  );
}
