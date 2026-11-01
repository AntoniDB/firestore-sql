import { redirect } from "next/navigation";

/** La raíz no tiene contenido propio: la app vive en /consola. */
export default function Inicio() {
  redirect("/consola");
}
