# Estado del proyecto

Última actualización: 2026-12-31. El desarrollo está **en pausa**. Este documento dice dónde quedó todo y cómo retomarlo.

## Resumen

- **Fase 1 (Base): código terminado, despliegue sin hacer.**
- Todo el código está en `main` (commit `aea9853`). No hay trabajo sin fusionar.
- Las fases 2 a 6 no se empezaron. Siguen en [plan-fases.md](plan-fases.md).
- Nada se ha desplegado: no existen aún el cliente OAuth, los recursos de Coolify ni la aplicación de Cloudflare Access.

## Qué está hecho

Ver las casillas marcadas de la Fase 1 en [plan-fases.md](plan-fases.md): estructura en capas, Better Auth con Google y correo permitido, Prisma 7 con migración inicial, cifrado AES-256-GCM, `accionProtegida()`, Dockerfiles, `docker-compose.yml` y pruebas.

Verificado el 2026-11-01: `npm run db:migrate` sobre una base vacía aplica `20261101000000_inicial` y no genera migraciones nuevas, es decir, el esquema y la migración coinciden.

## Qué falta (en orden)

Son los cuatro pasos pendientes de la Fase 1. Los pasos detallados están en [despliegue.md](despliegue.md).

1. **Cliente OAuth de Google.** Crearlo en Google Cloud Console y guardar `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
2. **Desplegar en Coolify.** PostgreSQL, emulador de Firestore (sin dominio ni puertos públicos) y la app, con todas las variables de `.env.example`.
3. **Cloudflare Access.** Aplicación Self-hosted con política Allow por tu correo.
4. **Verificación de despliegue.** Recorrer la lista al final de [despliegue.md](despliegue.md) y marcar las casillas de la Fase 1 con fecha.

Solo después empieza la **Fase 2 (Explorador)**: gestión de conexiones, adaptadores del emulador y de producción, árbol de colecciones y tabla de documentos.

## Para retomar

1. Lee `AGENTS.md` y [plan-fases.md](plan-fases.md).
2. Instala dependencias con `npm ci`. **No uses `npx prisma` antes de eso**: sin `node_modules` descarga Prisma 8 preliminar y el proyecto está fijado en 7.x.
3. Comprueba que todo sigue sano: `npm run verificar` y `npm run build`.
4. Revisa que las dependencias (Next.js, Better Auth, Prisma, win95ui) no hayan cambiado de versión mayor desde el 2026-11-01. `AGENTS.md` avisa de que esta versión de Next.js difiere de lo habitual: lee `node_modules/next/dist/docs/` antes de tocar código.
5. Sigue con el paso 1 de la lista de arriba.

## Notas del entorno de pruebas

- `npx prisma dev` (PGlite) comparte una sola base entre todas las conexiones. Sirve para pruebas de integración, pero **no para `migrate dev`**: falla con P3005 o P3006 porque no admite base sombra. Para `db:migrate` usa un PostgreSQL real (por ejemplo el de `docker-compose.yml`).
- Pendiente de la Fase 0 (repositorio de win95ui): `DataGrid` virtualizado, `TreeView` con `onExpand` y `Splitter`. No bloquea las fases 1 y 2; mientras tanto se pagina con win95ui 0.1.5.

## Seguridad al retomar

- Guarda `LLAVE_CIFRADO` en un gestor de contraseñas antes de desplegar: si se pierde, las credenciales guardadas no se pueden recuperar.
- Mantén `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` fija entre despliegues.
- No publiques nunca el puerto del emulador.
