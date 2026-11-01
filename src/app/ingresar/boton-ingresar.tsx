"use client";

import { useState } from "react";
import { clienteAuth } from "@/infraestructura/autenticacion/cliente";
import { Button, Window } from "@/ui/win95";

export function BotonIngresar() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function ingresar() {
    setCargando(true);
    setError(null);
    const { error: errorAuth } = await clienteAuth.signIn.social({
      provider: "google",
      callbackURL: "/consola",
      errorCallbackURL: "/ingresar",
    });
    if (errorAuth) {
      setError(errorAuth.message ?? "No se pudo iniciar sesión.");
      setCargando(false);
    }
  }

  return (
    <Window title="Firestore SQL — Ingresar" width={360}>
      <div className="pila" style={{ padding: 16 }}>
        <p>Acceso restringido. Ingresa con la cuenta de Google autorizada.</p>
        {error && <p role="alert">{error}</p>}
        <Button primary onClick={ingresar} disabled={cargando}>
          {cargando ? "Redirigiendo…" : "Ingresar con Google"}
        </Button>
      </div>
    </Window>
  );
}
