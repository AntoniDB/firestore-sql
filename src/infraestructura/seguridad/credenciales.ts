import "server-only";
import { entorno } from "@/compartido/config/entorno";
import { cifrar, descifrar, llaveDesdeBase64 } from "./cifrado";

/**
 * Puente entre el módulo de cifrado y la llave maestra del entorno.
 * Lo único que debe usar el resto de la app para guardar o leer credenciales.
 */
function llaveMaestra(): Buffer {
  return llaveDesdeBase64(entorno().LLAVE_CIFRADO);
}

export function cifrarCredencial(json: string): string {
  return cifrar(json, llaveMaestra());
}

/** Solo en memoria del servidor. El resultado NUNCA se devuelve al navegador. */
export function descifrarCredencial(textoCifrado: string): string {
  return descifrar(textoCifrado, llaveMaestra());
}
