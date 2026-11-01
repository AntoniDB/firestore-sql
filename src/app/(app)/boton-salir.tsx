"use client";

import { useRouter } from "next/navigation";
import { clienteAuth } from "@/infraestructura/autenticacion/cliente";
import { Button } from "@/ui/win95";

export function BotonSalir() {
  const router = useRouter();

  async function salir() {
    await clienteAuth.signOut();
    router.replace("/ingresar");
  }

  return <Button onClick={salir}>Salir</Button>;
}
