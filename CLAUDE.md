@AGENTS.md

# Notas para Claude

Las reglas del proyecto están en `AGENTS.md` (importado arriba) y valen igual para Claude. Esto agrega solo lo específico de cómo trabaja Claude en este repo.

## Forma de trabajo

- Antes de empezar una tarea, revisa `docs/plan-fases.md` para ubicarla en su fase y no adelantar trabajo de fases posteriores sin pedirlo.
- Para tareas de varias partes, usa la lista de tareas y deja como último paso la verificación (`npm run verificar` y `npm run build`).
- Ante una decisión de arquitectura nueva (librería, patrón, cambio de capa), pregunta antes de implementarla y luego regístrala en `docs/decisiones.md`.
- Responde y documenta en español, de forma breve. Si no estás seguro de algo (una API, una versión), verifícalo en `node_modules/` o en la documentación oficial antes de afirmarlo.

## Commits

- Mensajes en español, en imperativo y con prefijo de tipo: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
  Ejemplo: `feat: agregar adaptador del emulador de Firestore`.
- Un commit por cambio coherente. No mezclar refactor con funcionalidad.
- Trabaja en una rama (`fase-2/explorador`, `fix/sesion-expirada`) y abre un PR hacia `main`, salvo que se pida lo contrario.

## Entorno en la nube (sesiones remotas)

- `binaries.prisma.sh` puede estar bloqueado. Si `prisma generate` falla al descargar el schema engine, generar con un binario ficticio:
  `PRISMA_SCHEMA_ENGINE_BINARY=/ruta/a/script-que-sale-con-1 npx prisma generate`
  (`generate` no usa el schema engine; `migrate` sí).
- Sin Docker disponible, `npx prisma dev --name pruebas --detach` levanta un PostgreSQL local (puerto que indica la salida) útil para `npm run test:integracion`. Las migraciones se aplican con `psql -f prisma/migrations/<carpeta>/migration.sql`.
- Para revisar la interfaz, construir (`npm run build`), copiar `public/` y `.next/static/` dentro de `.next/standalone/`, iniciar `node server.js` y tomar capturas con Playwright.
