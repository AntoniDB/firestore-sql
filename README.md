# Firestore SQL

Cliente web tipo DataGrip para Firestore: explora colecciones como tablas y consulta con un **SQL en español** que se traduce a llamadas de Firestore. Uso personal, desplegado en un VPS.

```
SELECCIONAR nombre, deuda DE clientes DONDE ciudad = 'Lima' ORDENAR POR deuda DESC LIMITE 50
```

## Estado

**Fase 1 (base segura)**: autenticación, almacén de la app, cifrado de credenciales y despliegue. El explorador y el editor llegan en las fases 2 y 3. Ver [docs/plan-fases.md](docs/plan-fases.md).

## Stack

| Pieza | Elección |
| --- | --- |
| Framework | Next.js 16 (App Router, server actions, Cache Components) + TypeScript |
| Autenticación | Better Auth con Google, un solo correo permitido, detrás de Cloudflare Access |
| Almacén de la app | PostgreSQL + Prisma 7 |
| Firestore | Admin SDK (`firebase-admin`), solo en el servidor; emulador con Java 21 |
| Lenguaje | Parser propio con Chevrotain |
| Editor | Monaco |
| Interfaz | [win95ui](https://www.npmjs.com/package/win95ui) |
| Pruebas | Vitest |

## Arranque rápido

```bash
npm install
cp .env.example .env.local   # completar valores
docker compose up -d         # PostgreSQL + emulador de Firestore
npm run db:deploy
npm run dev                  # http://localhost:3000
```

Detalle en [docs/desarrollo.md](docs/desarrollo.md).

## Documentación

- [Arquitectura](docs/arquitectura.md): capas, carpetas, flujo de una consulta.
- [Componentes](docs/componentes.md): módulos del sistema y componentes de interfaz.
- [Lenguaje SQL](docs/lenguaje-sql.md): palabras clave, niveles y reglas del dialecto.
- [Seguridad](docs/seguridad.md): autenticación, server actions y credenciales.
- [Desarrollo](docs/desarrollo.md): entorno local, scripts y migraciones.
- [Despliegue](docs/despliegue.md): Coolify y Cloudflare Access.
- [Estado del proyecto (en pausa) y cómo retomarlo](docs/estado-proyecto.md).
- [Plan por fases](docs/plan-fases.md) y [registro de decisiones](docs/decisiones.md).

Para agentes de código: [AGENTS.md](AGENTS.md) y [CLAUDE.md](CLAUDE.md).
