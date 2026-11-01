# Registro de decisiones

Decisiones de arquitectura tomadas y su motivo. Agregar una fila por decisión nueva, la más reciente arriba. No borrar filas: si una decisión cambia, agregar otra que la reemplace.

| # | Fecha | Decisión | Motivo | Alternativas descartadas |
| --- | --- | --- | --- | --- |
| 12 | 2026-11-01 | Migración inicial versionada en el repo | El contenedor aplica `prisma migrate deploy` al arrancar | `prisma db push` en producción |
| 11 | 2026-11-01 | `src/ui/win95.ts` como único punto de entrada a win95ui | win95ui 0.1.5 no declara `"use client"` | Importar `win95ui` directo (falla en Server Components) |
| 10 | 2026-11-01 | Better Auth en lugar de NextAuth | NextAuth v5 sigue en beta; Auth.js lo mantiene el equipo de Better Auth y recomiendan Better Auth para proyectos nuevos | NextAuth v5 beta |
| 9 | 2026-11-01 | Emulador con Java 21 | firebase-tools 15 eliminó el soporte de Java anterior a 21 | OpenJDK 11/17 |
| 8 | 2026-10-29 | Cloudflare Access delante de la app | Credenciales de producción en un servidor público | Solo login de la app |
| 7 | 2026-10-29 | Chevrotain para el parser | Gramática en TypeScript, errores con posición, buen soporte de recuperación | Peggy, parser a mano |
| 6 | 2026-10-29 | Prisma 7 con PostgreSQL | Ya administrado en el VPS, con respaldos a MinIO | Drizzle; Redis como almacén principal |
| 5 | 2026-10-29 | Solo adaptador Standard | La base de producción es edición Standard | Pipelines (Enterprise) |
| 4 | 2026-10-29 | Server actions + una sola ruta HTTP (auth) | No exponer rutas de datos; React ya serializa `Date`, `Uint8Array` y objetos planos | Route handlers por recurso |
| 3 | 2026-10-29 | Monaco como editor | Resaltado, autocompletado y errores al estilo VS Code | CodeMirror 6 |
| 2 | 2026-10-29 | Dialecto SQL en español con AST intermedio | El idioma no llega más allá del lexer; el plan es independiente | Traducir texto a texto |
| 1 | 2026-10-29 | TypeScript, Next.js, arquitectura modular en capas | El núcleo es un parser con AST: los tipos evitan errores en tiempo de ejecución | JavaScript |
