import { redirect } from "next/navigation";
import { obtenerUsuario } from "@/infraestructura/autenticacion/sesion";
import { BotonSalir } from "./boton-salir";

/** Lee la sesión en el servidor. Debe renderizarse dentro de un <Suspense>. */
export async function BarraUsuario() {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/ingresar");

  return (
    <span className="fila">
      <span>{usuario.correo}</span>
      <BotonSalir />
    </span>
  );
}
