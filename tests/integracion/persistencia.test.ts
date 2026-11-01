/**
 * Pruebas de integración contra un PostgreSQL real con las migraciones aplicadas.
 * Se omiten si no existe DATABASE_URL_PRUEBAS. Ejecutar con: npm run test:integracion
 *
 * Usa una base desechable: crea y borra sus propios registros.
 */
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const url = process.env.DATABASE_URL_PRUEBAS;
const CORREO = "permitido@ejemplo.com";
const DESDE_GOOGLE = { method: "oauth", oauth: { providerId: "google" } } as const;

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

describe.skipIf(!url)("persistencia y autenticación (PostgreSQL real)", () => {
  type Modulos = {
    db: typeof import("@/infraestructura/persistencia/prisma").db;
    auth: typeof import("@/infraestructura/autenticacion/auth").auth;
    cifrarCredencial: typeof import("@/infraestructura/seguridad/credenciales").cifrarCredencial;
    descifrarCredencial: typeof import("@/infraestructura/seguridad/credenciales").descifrarCredencial;
  };
  let m: Modulos;

  beforeAll(async () => {
    Object.assign(process.env, {
      DATABASE_URL: url,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "id-de-prueba",
      GOOGLE_CLIENT_SECRET: "secreto-de-prueba",
      CORREO_PERMITIDO: CORREO.toUpperCase(), // se normaliza a minúsculas
      LLAVE_CIFRADO: randomBytes(32).toString("base64"),
    });
    m = {
      ...(await import("@/infraestructura/persistencia/prisma")),
      ...(await import("@/infraestructura/autenticacion/auth")),
      ...(await import("@/infraestructura/seguridad/credenciales")),
    };
    await m.db().user.deleteMany({ where: { email: { endsWith: "@ejemplo.com" } } });
  });

  afterAll(async () => {
    await m?.db().user.deleteMany({ where: { email: { endsWith: "@ejemplo.com" } } });
    await m?.db().$disconnect();
  });

  it("validateUserInfo admite solo el correo permitido (sin distinguir mayúsculas)", async () => {
    const validar = m.auth().options.user?.validateUserInfo;
    expect(validar).toBeTypeOf("function");
    const probar = (email: string) => validar!({ user: { email }, source: { ...DESDE_GOOGLE, action: "sign-in" } });

    expect(await probar("intruso@ejemplo.com")).toMatchObject({ error: "correo_no_permitido" });
    expect(await probar("")).toMatchObject({ error: "correo_no_permitido" });
    expect(await probar(CORREO)).toBeUndefined();
    expect(await probar(CORREO.toUpperCase())).toBeUndefined();
  });

  it("crear un usuario fuera de un endpoint de Better Auth falla (la compuerta no se salta)", async () => {
    const ctx = await m.auth().$context;
    await expect(
      ctx.internalAdapter.createUser({ email: CORREO, name: "Antonio", emailVerified: true }, DESDE_GOOGLE),
    ).rejects.toThrow();
  });

  it("crea la sesión del usuario permitido", async () => {
    // Simula el resultado de un ingreso con Google ya validado.
    const usuario = await m.db().user.create({
      data: { id: "usuario-permitido", email: CORREO, name: "Antonio", emailVerified: true },
    });
    const ctx = await m.auth().$context;
    const sesion = await ctx.internalAdapter.createSession(usuario.id);
    expect(sesion.userId).toBe(usuario.id);
  });

  it("Better Auth rechaza crear una sesión para un usuario con otro correo", async () => {
    // Usuario insertado directo en la base (sin pasar por validateUserInfo).
    const intruso = await m.db().user.create({
      data: { id: "intruso-directo", email: "otro@ejemplo.com", name: "Otro", emailVerified: true },
    });
    const ctx = await m.auth().$context;
    await expect(ctx.internalAdapter.createSession(intruso.id)).rejects.toThrow();
    expect(await m.db().session.count({ where: { userId: intruso.id } })).toBe(0);
  });

  it("guarda una conexión con la credencial cifrada y la recupera", async () => {
    const usuario = await m.db().user.findUniqueOrThrow({ where: { email: CORREO } });
    const credencial = JSON.stringify({ type: "service_account", project_id: "demo" });

    const conexion = await m.db().conexion.create({
      data: {
        nombre: "Producción demo",
        tipo: "PRODUCCION",
        projectId: "demo",
        credencialCifrada: m.cifrarCredencial(credencial),
        usuarioId: usuario.id,
      },
    });
    expect(conexion.soloLectura).toBe(true);
    expect(conexion.edicion).toBe("DESCONOCIDA");
    expect(conexion.databaseId).toBe("(default)");
    expect(conexion.credencialCifrada).not.toContain("service_account");
    expect(m.descifrarCredencial(conexion.credencialCifrada!)).toBe(credencial);

    await m.db().consultaGuardada.create({
      data: { nombre: "Clientes de Lima", texto: "SELECCIONAR * DE clientes", usuarioId: usuario.id, conexionId: conexion.id },
    });
    await m.db().historialConsulta.create({
      data: { texto: "SELECCIONAR * DE clientes LIMITE 10", documentosLeidos: 10, usuarioId: usuario.id, conexionId: conexion.id },
    });
    await m.db().auditoria.create({
      data: {
        accion: "ACTUALIZAR",
        consulta: "ACTUALIZAR clientes ...",
        documentosAfectados: ["clientes/a", "clientes/b"],
        usuarioId: usuario.id,
        conexionId: conexion.id,
      },
    });

    const conTodo = await m.db().conexion.findUniqueOrThrow({
      where: { id: conexion.id },
      include: { consultasGuardadas: true, historial: true, auditoria: true },
    });
    expect(conTodo.consultasGuardadas).toHaveLength(1);
    expect(conTodo.historial[0].documentosLeidos).toBe(10);
    expect(conTodo.auditoria[0].documentosAfectados).toEqual(["clientes/a", "clientes/b"]);
  });

  it("impide dos conexiones con el mismo nombre para el mismo usuario", async () => {
    const usuario = await m.db().user.findUniqueOrThrow({ where: { email: CORREO } });
    await expect(
      m.db().conexion.create({
        data: { nombre: "Producción demo", tipo: "EMULADOR", projectId: "demo", usuarioId: usuario.id },
      }),
    ).rejects.toThrow();
  });
});
