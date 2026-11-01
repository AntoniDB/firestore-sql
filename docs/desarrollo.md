# Desarrollo local

## Requisitos

- Node.js 22 o superior.
- Docker (para PostgreSQL y el emulador), o Java 21 si se corre el emulador sin Docker.
- Un cliente OAuth de Google con `http://localhost:3000/api/auth/callback/google` como redirección (ver [despliegue.md](despliegue.md)).

## Primer arranque

```bash
npm install                 # también ejecuta prisma generate
cp .env.example .env.local  # completar los valores
docker compose up -d        # PostgreSQL + emulador de Firestore
npm run db:deploy           # aplica las migraciones
npm run dev                 # http://localhost:3000
```

Con `docker compose`, `DATABASE_URL=postgres://firestore_sql:firestore_sql@localhost:5432/firestore_sql`. El emulador queda en `localhost:8080` (solo tu máquina) y guarda sus datos en `.datos-emulador/`.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | `prisma generate` + build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:integracion` | Pruebas contra PostgreSQL real (requiere `DATABASE_URL_PRUEBAS`) |
| `npm run verificar` | lint + tipos + pruebas unitarias |
| `npm run db:migrate` | Crea una migración nueva desde el esquema (`prisma migrate dev`) |
| `npm run db:deploy` | Aplica migraciones pendientes |

## Cambios en la base

1. Editar `prisma/schema.prisma`.
2. `npm run db:migrate -- --name descripcion_corta`.
3. Versionar la carpeta nueva en `prisma/migrations/`.

Las tablas de Better Auth (`user`, `session`, `account`, `verification`) siguen el esquema base de Better Auth 1.7. Si se agrega un plugin que extiende el esquema, regenerarlas con `npx @better-auth/cli generate`.

## Cargar datos de producción en el emulador

Opción recomendada (Fase 6): la función "Copiar al emulador" de la app.

Opción manual con un export de `gcloud`:

```bash
gcloud firestore export gs://TU_BUCKET/mi-backup
gsutil -m cp -r gs://TU_BUCKET/mi-backup ./.datos-emulador/firestore_export
```

Crear `./.datos-emulador/firebase-export-metadata.json` con `metadata_file` apuntando al `.overall_export_metadata` del export y reiniciar el emulador. El formato y las versiones conviene copiarlos de un export hecho por el propio emulador.

## Notas de versiones

- **Prisma**: fijado en 7.x. La etiqueta `latest` de `prisma` en npm apuntaba a una versión preliminar 8 (noviembre de 2026); no actualizar sin revisar.
- **Next.js 16.4**: `cacheComponents` activo, `middleware.ts` → `proxy.ts`. Documentación local en `node_modules/next/dist/docs/`.
- **firebase-tools 15**: el emulador exige Java 21.
- **Vitest 5**: si `beforeEach` devuelve una función, Vitest la ejecuta como limpieza. Usar llaves: `beforeEach(() => { mock.mockReset(); })`.
