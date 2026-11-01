import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ErrorAplicacion } from "@/compartido/errores";

const requerirUsuario = vi.fn();
vi.mock("@/infraestructura/autenticacion/sesion", () => ({ requerirUsuario: () => requerirUsuario() }));

const { accionProtegida } = await import("@/app/acciones/proteger");

const usuario = { id: "u1", nombre: "Antonio", correo: "a@b.com", imagen: null };

describe("accionProtegida", () => {
  beforeEach(() => {
    requerirUsuario.mockReset();
  });

  it("ejecuta el manejador con la entrada validada y el usuario de la sesión", async () => {
    requerirUsuario.mockResolvedValue(usuario);
    const accion = accionProtegida(z.object({ n: z.number() }), async ({ n }, { usuario: u }) => `${u.id}:${n * 2}`);
    expect(await accion({ n: 21 })).toEqual({ ok: true, datos: "u1:42" });
  });

  it("devuelve NO_AUTENTICADO sin ejecutar el manejador si no hay sesión", async () => {
    requerirUsuario.mockImplementation(async () => {
      throw new ErrorAplicacion("NO_AUTENTICADO", "Tu sesión no es válida.");
    });
    const manejador = vi.fn();
    const resultado = await accionProtegida(z.undefined(), manejador)(undefined);
    expect(resultado).toMatchObject({ ok: false, error: { codigo: "NO_AUTENTICADO" } });
    expect(manejador).not.toHaveBeenCalled();
  });

  it("verifica la sesión antes de validar la entrada", async () => {
    requerirUsuario.mockImplementation(async () => {
      throw new ErrorAplicacion("NO_AUTENTICADO", "x");
    });
    const resultado = await accionProtegida(z.object({ n: z.number() }), async () => 1)({ n: "no-numero" } as never);
    expect(resultado).toMatchObject({ ok: false, error: { codigo: "NO_AUTENTICADO" } });
  });

  it("devuelve DATOS_INVALIDOS con el detalle por campo", async () => {
    requerirUsuario.mockResolvedValue(usuario);
    const resultado = await accionProtegida(z.object({ nombre: z.string().min(1) }), async () => 1)({ nombre: "" });
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(resultado.error.codigo).toBe("DATOS_INVALIDOS");
      expect(resultado.error.campos?.nombre?.length).toBeGreaterThan(0);
    }
  });

  it("propaga ErrorAplicacion con su código y mensaje", async () => {
    requerirUsuario.mockResolvedValue(usuario);
    const resultado = await accionProtegida(z.undefined(), async () => {
      throw new ErrorAplicacion("SOLO_LECTURA", "La conexión está en solo lectura.");
    })(undefined);
    expect(resultado).toEqual({
      ok: false,
      error: { codigo: "SOLO_LECTURA", mensaje: "La conexión está en solo lectura." },
    });
  });

  it("oculta el detalle de errores internos", async () => {
    requerirUsuario.mockResolvedValue(usuario);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const resultado = await accionProtegida(z.undefined(), async () => {
      throw new Error("password=secreto en la cadena de conexión");
    })(undefined);
    expect(resultado).toEqual({ ok: false, error: { codigo: "ERROR_INTERNO", mensaje: "Ocurrió un error inesperado." } });
  });
});
