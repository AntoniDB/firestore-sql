import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { cifrar, descifrar, llaveDesdeBase64 } from "@/infraestructura/seguridad/cifrado";

const llave = randomBytes(32);
const credencial = JSON.stringify({ type: "service_account", project_id: "demo", private_key: "-----BEGIN…" });

describe("cifrado AES-256-GCM", () => {
  it("cifra y descifra de vuelta al texto original", () => {
    expect(descifrar(cifrar(credencial, llave), llave)).toBe(credencial);
  });

  it("usa un IV distinto en cada cifrado", () => {
    expect(cifrar(credencial, llave)).not.toBe(cifrar(credencial, llave));
  });

  it("produce el formato v1:iv:tag:datos", () => {
    const partes = cifrar(credencial, llave).split(":");
    expect(partes).toHaveLength(4);
    expect(partes[0]).toBe("v1");
    expect(Buffer.from(partes[1], "base64")).toHaveLength(12);
    expect(Buffer.from(partes[2], "base64")).toHaveLength(16);
  });

  it("rechaza un texto alterado", () => {
    const [v, iv, tag, datos] = cifrar(credencial, llave).split(":");
    const alterado = Buffer.from(datos, "base64");
    alterado[0] ^= 0xff;
    expect(() => descifrar([v, iv, tag, alterado.toString("base64")].join(":"), llave)).toThrow();
  });

  it("rechaza una llave distinta", () => {
    expect(() => descifrar(cifrar(credencial, llave), randomBytes(32))).toThrow();
  });

  it("rechaza un formato desconocido", () => {
    expect(() => descifrar("v2:a:b:c", llave)).toThrow("Formato de texto cifrado no reconocido");
  });

  it("valida que la llave en base64 mida 32 bytes", () => {
    expect(llaveDesdeBase64(randomBytes(32).toString("base64"))).toHaveLength(32);
    expect(() => llaveDesdeBase64(randomBytes(16).toString("base64"))).toThrow("32 bytes");
  });
});
