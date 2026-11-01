import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Cifrado simétrico AES-256-GCM para credenciales de Firestore guardadas en PostgreSQL.
 *
 * Formato del texto cifrado: `v1:<iv>:<tag>:<datos>` (cada parte en base64).
 * - v1: versión del formato, para poder rotar algoritmo o llave en el futuro.
 * - iv: 12 bytes aleatorios por cada cifrado (nunca se reutiliza).
 * - tag: etiqueta de autenticación GCM (16 bytes); detecta cualquier alteración.
 *
 * Este módulo no lee variables de entorno: recibe la llave, para poder probarlo aislado.
 */
const ALGORITMO = "aes-256-gcm";
const VERSION = "v1";
const BYTES_IV = 12;
const BYTES_LLAVE = 32;

export function llaveDesdeBase64(base64: string): Buffer {
  const llave = Buffer.from(base64, "base64");
  if (llave.length !== BYTES_LLAVE) {
    throw new Error(
      `La llave de cifrado debe medir ${BYTES_LLAVE} bytes en base64 (mide ${llave.length}). Genera una con: openssl rand -base64 32`,
    );
  }
  return llave;
}

export function cifrar(textoPlano: string, llave: Buffer): string {
  const iv = randomBytes(BYTES_IV);
  const cifrador = createCipheriv(ALGORITMO, llave, iv);
  const datos = Buffer.concat([cifrador.update(textoPlano, "utf8"), cifrador.final()]);
  const tag = cifrador.getAuthTag();
  return [VERSION, iv.toString("base64"), tag.toString("base64"), datos.toString("base64")].join(":");
}

export function descifrar(textoCifrado: string, llave: Buffer): string {
  const partes = textoCifrado.split(":");
  if (partes.length !== 4 || partes[0] !== VERSION) {
    throw new Error("Formato de texto cifrado no reconocido");
  }
  const [, ivB64, tagB64, datosB64] = partes;
  const descifrador = createDecipheriv(ALGORITMO, llave, Buffer.from(ivB64, "base64"));
  descifrador.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([descifrador.update(Buffer.from(datosB64, "base64")), descifrador.final()]).toString("utf8");
}
