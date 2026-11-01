# Plan por fases

Cada fase termina con algo usable. Marcar las casillas al completar y anotar la fecha.

| Fase | Objetivo | Lista cuando |
| --- | --- | --- |
| 0. win95ui | Completar componentes de la librería | Tabla de 10 000 filas fluida; versión publicada en npm |
| 1. Base | Esqueleto seguro desplegado | Ingresas desde fuera de casa y nadie más puede |
| 2. Explorador | Navegar sin SQL | Navegas emulador y producción en solo lectura |
| 3. SQL básico | Primer nivel del lenguaje | Las consultas básicas devuelven lo mismo que el SDK |
| 4. Producción segura | Usar producción sin miedo | Antes de ejecutar sabes cuánto leerá la consulta |
| 5. SQL intermedio | Segundo nivel y escrituras | Editas producción con confirmación y registro |
| 6. SQL avanzado y esquema | Lo que Firestore no hace solo | Un JOIN funciona en emulador y producción |

## Fase 0 — win95ui (repositorio de win95ui)

- [ ] Publicar en npm el `DataGrid` virtualizado
- [ ] `TreeView` con `onExpand` (carga perezosa)
- [ ] `Splitter`
- [ ] `"use client"` en componentes con hooks
- [ ] `Taskbar`: reloj inicializado en `useEffect`

No bloquea las fases 1 y 2: mientras tanto se usa la 0.1.5 con paginación.

## Fase 1 — Base

- [x] Next.js 16 + TypeScript, estructura en capas (2026-11-01)
- [x] Better Auth con Google y correo permitido (2026-11-01)
- [x] PostgreSQL con Prisma 7 y migración inicial (2026-11-01)
- [x] Cifrado AES-256-GCM de credenciales (2026-11-01)
- [x] `accionProtegida()` y acción de ejemplo (2026-11-01)
- [x] Dockerfile de la app y del emulador (Java 21), `docker-compose.yml` (2026-11-01)
- [x] Pruebas unitarias e integración (2026-11-01)
- [ ] Cliente OAuth de Google creado
- [ ] Desplegado en Coolify (app, PostgreSQL, emulador)
- [ ] Cloudflare Access configurado
- [ ] Verificación de despliegue completa (ver [despliegue.md](despliegue.md))

## Fase 2 — Explorador

- [ ] Gestión de conexiones (alta, edición, borrado; credencial cifrada)
- [ ] Adaptador emulador y adaptador Standard (`FuenteDeDatos`)
- [ ] Mapeo de tipos Firestore ⇄ valores planos
- [ ] Árbol de colecciones y subcolecciones (`ArbolColecciones`)
- [ ] Tabla de documentos paginada con cursores (`TablaResultados`)
- [ ] Vista JSON de un documento
- [ ] Paneles con `Divisor`

## Fase 3 — SQL básico

- [ ] Lexer y parser Chevrotain del nivel básico
- [ ] AST y errores con línea/columna
- [ ] Planificador: traducción a consultas nativas
- [ ] Monaco con lenguaje propio, resaltado y errores
- [ ] Código Firestore generado visible
- [ ] Pruebas texto → AST → plan; comparación contra el SDK en el emulador

## Fase 4 — Producción segura

- [ ] Detección de edición al conectar
- [ ] `EXPLICAR` con lecturas estimadas (`count()`)
- [ ] Contador de lecturas por consulta y por sesión
- [ ] `LIMITE` 100 por defecto en producción
- [ ] Badge "PRODUCCIÓN"
- [ ] Historial y consultas guardadas

## Fase 5 — SQL intermedio

- [ ] `O`, `NO`, `COMO`, `DE GRUPO`, subcolecciones
- [ ] `CONTAR`, `SUMA`, `PROMEDIO` nativos
- [ ] `INSERTAR`, `ACTUALIZAR`, `ELIMINAR` con vista previa y confirmación
- [ ] Auditoría
- [ ] Autocompletado desde el esquema

## Fase 6 — SQL avanzado y esquema

- [ ] Ejecutor en memoria: `ENLAZAR`, `AGRUPAR POR`, `TENIENDO`, `DISTINTO`, subconsultas
- [ ] Esquema inferido por muestreo
- [ ] Diagrama de relaciones
- [ ] Copiar al emulador con límite por colección
- [ ] Exportar CSV y JSON
- [ ] Redis solo si la caché de esquemas o resultados lo requiere
