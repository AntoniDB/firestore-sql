# Arquitectura

Firestore SQL es una app Next.js de un solo usuario, desplegada en un VPS, que permite explorar y consultar bases Firestore con un lenguaje SQL en español. El navegador nunca habla con Firestore: todo pasa por el servidor.

```mermaid
flowchart LR
    N["Navegador<br/>Monaco + win95ui"] -- HTTPS<br/>Cloudflare Access --> P
    subgraph VPS["VPS Hetzner · Coolify"]
        subgraph APP["App Next.js"]
            P["Presentación<br/>páginas · server actions"] --> A["Aplicación<br/>casos de uso"]
            A --> D["Dominio<br/>lenguaje · planificador · esquema"]
            A --> I["Infraestructura<br/>adaptadores · cifrado · Prisma"]
        end
        I --> PG[("PostgreSQL")]
        I --> EM["Emulador Firestore<br/>red interna"]
    end
    I --> FS[("Firestore producción<br/>Admin SDK")]
```

## Capas

| Capa | Carpeta | Responsabilidad | Puede importar |
| --- | --- | --- | --- |
| Presentación | `src/app`, `src/ui` | Páginas, layouts, server actions, componentes visuales | Aplicación, dominio (tipos), `compartido` |
| Aplicación | `src/aplicacion` | Casos de uso: orquestan dominio e infraestructura | Dominio, infraestructura, `compartido` |
| Dominio | `src/dominio` | Lenguaje SQL, planificador, esquema, tipos y puertos | Solo `compartido` (sin Next.js, Firestore ni Prisma) |
| Infraestructura | `src/infraestructura` | Firestore, PostgreSQL, Better Auth, cifrado, mapeo | Dominio (puertos y tipos), `compartido` |
| Compartido | `src/compartido` | Errores, `Resultado`, configuración de entorno | Nada de las otras capas |

Reglas:

1. **El dominio es puro.** No importa `next/*`, `firebase-admin`, `@prisma/client` ni nada con efectos. Así el lenguaje se prueba solo y se puede cambiar el motor sin tocarlo.
2. **La infraestructura implementa puertos del dominio.** Ejemplo: `FuenteDeDatos` (`src/dominio/fuente-datos/fuente-datos.ts`) la implementan los adaptadores de emulador y producción.
3. **Todo lo que toca secretos lleva `import "server-only"`.** Un import accidental desde un componente de cliente rompe el build en lugar de filtrar la credencial.
4. **Las server actions no tienen lógica.** Validan con Zod mediante `accionProtegida()` y llaman a un caso de uso.

## Estructura de carpetas

```
src/
  app/                        presentación (App Router)
    (app)/                    pantallas privadas (layout con verificación de sesión)
      consola/                editor + resultados
    acciones/                 server actions ("use server"), todas con accionProtegida()
    api/auth/[...all]/        única ruta HTTP: endpoints de Better Auth (OAuth)
    ingresar/                 login público
  ui/                         componentes visuales propios + win95.ts (puente a win95ui)
  aplicacion/                 casos de uso, agrupados por tema
  dominio/
    conexion/                 modelo de conexión y edición de Firestore
    fuente-datos/             puerto FuenteDeDatos y valores planos
    lenguaje/                 lexer, parser, AST (Fase 3)
    planificador/             plan de ejecución y estimación de lecturas (Fase 3)
    esquema/                  inferencia de campos y relaciones (Fase 6)
  infraestructura/
    autenticacion/            Better Auth (servidor, cliente, sesión)
    persistencia/             Prisma + PostgreSQL
    seguridad/                cifrado AES-256-GCM de credenciales
    firestore/                adaptadores emulador y standard (Fase 2)
    mapeo/                    tipos Firestore ⇄ valores planos (Fase 2)
    memoria/                  ejecutor en memoria para JOIN/GROUP BY (Fase 6)
  compartido/                 errores, Resultado, entorno
  generated/prisma/           cliente Prisma generado (no se versiona)
  proxy.ts                    redirección optimista a /ingresar
prisma/                       esquema y migraciones
tests/                        unitarias (Vitest) e integración (PostgreSQL real)
docker/emulador/              imagen del emulador de Firestore (Java 21)
```

## Flujo de una consulta (objetivo de la Fase 3)

1. Monaco envía el texto a la server action `ejecutarConsulta`.
2. `accionProtegida()` verifica la sesión y valida la entrada.
3. El parser (dominio) convierte el texto en AST; un error vuelve con línea y columna en español.
4. El planificador decide qué parte va nativa a Firestore y qué parte se resuelve en memoria, y estima lecturas.
5. El adaptador de la conexión activa ejecuta el plan (emulador o Standard).
6. El mapeo convierte los tipos de Firestore a valores planos y el resultado vuelve como `Resultado<T>`.

## Comunicación servidor ⇄ navegador

- **Server actions** para todo lo que pide el navegador. Son endpoints POST públicos: por eso todas pasan por `accionProtegida()` (ver [seguridad.md](seguridad.md)).
- **Una sola ruta HTTP**: `/api/auth/[...all]` de Better Auth. El callback de OAuth de Google necesita una URL fija.
- **Sin serialización propia.** React ya envía `Date`, `Uint8Array`, arreglos y objetos planos. Los tipos de Firestore se convierten a esas formas (`src/dominio/fuente-datos/valores.ts`).
- **Forma de respuesta única:** `Resultado<T>` = `{ ok: true, datos }` o `{ ok: false, error: { codigo, mensaje } }`.

## Next.js 16: Cache Components

`cacheComponents` está activo (valor por defecto de Next.js 16.4). Consecuencias:

- Leer `headers()` o `cookies()` (la sesión) fuera de un `<Suspense>` es **error de compilación**. Los componentes que leen la sesión van dentro de un límite (ver `src/app/(app)/layout.tsx`).
- Un componente de cliente que use `new Date()` al renderizar también necesita `<Suspense>` (caso del reloj del `Taskbar` de win95ui).
- En funciones del servidor, llamar `await headers()` **antes** de tocar configuración que exige variables de entorno, para que el prerender se detenga ahí (ver `obtenerUsuario`).
- `middleware.ts` ahora se llama `proxy.ts`.

La documentación de Next.js para esta versión está en `node_modules/next/dist/docs/`. Consultarla antes de usar una API de Next.js.

## Persistencia

PostgreSQL guarda solo datos propios de la app; Firestore no se replica aquí.

| Tabla | Contenido |
| --- | --- |
| `user`, `session`, `account`, `verification` | Better Auth |
| `conexion` | Conexiones a Firestore; credencial cifrada, edición detectada, solo lectura |
| `consulta_guardada` | Consultas con nombre |
| `historial_consulta` | Cada ejecución: texto, documentos leídos, duración, error |
| `auditoria` | Toda escritura hecha en una conexión |

Prisma 7: el cliente se genera en `src/generated/prisma` con el generador `prisma-client` y usa el adaptador `@prisma/adapter-pg`. El cliente se crea al primer uso (`db()`), no al importar, para que `next build` no exija `DATABASE_URL`.

## Modos de trabajo

| | Datos locales (emulador) | Producción |
| --- | --- | --- |
| Conexión | Admin SDK → contenedor del emulador (red interna) | Admin SDK con cuenta de servicio descifrada en memoria |
| Costo | Ninguno | Cada documento leído cuenta |
| SQL | Todo el lenguaje, en memoria | Traducido a consultas nativas + memoria, con protecciones |
| Escrituras | Libres | Solo lectura por defecto, vista previa, confirmación y auditoría |

La edición de la base (Standard o Enterprise) se detecta al conectar. La base actual es **Standard**, así que solo se implementa el adaptador de consultas clásicas; Enterprise (pipelines) queda fuera del alcance.
