<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Firestore SQL — instrucciones para agentes

Cliente web tipo DataGrip para Firestore, de un solo usuario, con un lenguaje SQL en español. Next.js 16 + TypeScript, desplegado en un VPS con Coolify. Lee esto completo antes de cambiar código.

## Documentación (léela según la tarea)

| Tarea | Documento |
| --- | --- |
| Dónde va cada cosa, capas, flujo | `docs/arquitectura.md` |
| Qué módulos y componentes existen | `docs/componentes.md` |
| Lenguaje SQL en español | `docs/lenguaje-sql.md` |
| Autenticación, credenciales, server actions | `docs/seguridad.md` |
| Arranque local, scripts, migraciones | `docs/desarrollo.md` |
| Coolify, Cloudflare Access | `docs/despliegue.md` |
| Qué sigue | `docs/plan-fases.md` |
| Dónde quedó el proyecto (pausado) | `docs/estado-proyecto.md` |
| Por qué se eligió algo | `docs/decisiones.md` |

## Idioma y nombres

- Código, comentarios, mensajes de error, commits y documentación **en español**: `obtenerUsuario`, `accionProtegida`, `TablaResultados`.
- Excepciones: nombres impuestos por librerías (tablas de Better Auth `user`/`session`, `proxy.ts`, `page.tsx`, props de win95ui).
- Archivos en `kebab-case`; componentes React en `PascalCase`; funciones y variables en `camelCase`.
- Mensajes al usuario: breves, en español, sin detalles técnicos internos.

## Reglas de arquitectura (obligatorias)

1. **Capas** (`docs/arquitectura.md`): `app`/`ui` → `aplicacion` → `dominio` ← `infraestructura`. El **dominio no importa** `next/*`, `firebase-admin`, `@prisma/client` ni nada con efectos.
2. **Toda server action** se define con `accionProtegida(esquemaZod, manejador)` en un archivo `"use server"` dentro de `src/app/acciones/`. Sin lógica de negocio: llama a un caso de uso de `src/aplicacion/`. Ejemplo: `src/app/acciones/sistema.ts`.
3. **El usuario sale de la sesión**, nunca de un argumento. Un ID que envía el cliente es solo un selector: verificar que pertenece al usuario.
4. **No crear rutas HTTP nuevas** (`route.ts`). La única es `/api/auth/[...all]` de Better Auth.
5. **`import "server-only"`** en todo módulo que use secretos, Prisma, Better Auth o el Admin SDK.
6. **Nunca** usar `NEXT_PUBLIC_` para secretos, ni devolver credenciales o registros completos al navegador.
7. **win95ui solo desde `@/ui/win95`.** Si se necesita un componente de win95ui que no está listado ahí, agregarlo a `src/ui/win95.ts` (nombre por nombre; `export *` no funciona en archivos `"use client"`).
8. **Prisma con `db()`** (`src/infraestructura/persistencia/prisma.ts`); no crear otros `PrismaClient`.
9. **Respuestas de acciones** con `Resultado<T>` (`src/compartido/resultado.ts`); errores esperados con `ErrorAplicacion` y un `CodigoError`.

## Next.js 16 (diferencias que importan aquí)

- `cacheComponents` está activo: leer `headers()`/`cookies()` (la sesión) fuera de `<Suspense>` rompe el build. Los componentes que leen la sesión van dentro de un límite.
- Un componente de cliente que use `new Date()` al renderizar también necesita `<Suspense>`.
- En funciones del servidor, `await headers()` va **antes** de tocar configuración que exige variables de entorno (ver `obtenerUsuario`).
- `middleware.ts` ahora es `src/proxy.ts`, y es solo una redirección optimista.
- Consulta `node_modules/next/dist/docs/` antes de usar una API de Next.js.

## Comandos

```bash
npm run verificar          # lint + tipos + pruebas unitarias (obligatorio antes de terminar)
npm run build              # debe pasar
npm run test:integracion   # con DATABASE_URL_PRUEBAS apuntando a un PostgreSQL desechable
npm run db:migrate -- --name descripcion   # tras cambiar prisma/schema.prisma
```

## Definición de terminado

- [ ] `npm run verificar` y `npm run build` pasan.
- [ ] Pruebas nuevas para la lógica nueva (dominio y `accionProtegida`/casos de uso).
- [ ] Si cambió el esquema: migración nueva versionada en `prisma/migrations/`.
- [ ] Documentación actualizada: `docs/componentes.md` (módulo o componente nuevo), `docs/plan-fases.md` (casillas con fecha), `docs/decisiones.md` (decisión de arquitectura nueva).
- [ ] Ningún secreto en el código, en `.env.example` ni en los logs.

## Trampas conocidas

- **Prisma** está fijado en 7.x: la etiqueta `latest` de `prisma` en npm apuntaba a una 8 preliminar. No actualizar sin revisar.
- **Vitest 5**: si `beforeEach` devuelve una función, se ejecuta como limpieza. Usa llaves.
- **`output: "standalone"`**: `next start` no sirve; en producción se usa `node server.js` (ver `Dockerfile`).
- **Emulador**: requiere Java 21 (firebase-tools 15). Su puerto nunca se publica a internet.
- **win95ui 0.1.5**: `DataGrid` sin virtualización (paginar), `TreeView` sin `onExpand`, sin `Splitter`. Ver `docs/componentes.md`.
