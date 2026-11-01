# Componentes

Dos catálogos: los **módulos del sistema** (qué hace cada pieza del código) y los **componentes de interfaz** (qué se usa de win95ui y qué es propio).

## Módulos del sistema

| Módulo | Archivo | Capa | Estado | Qué hace |
| --- | --- | --- | --- | --- |
| Entorno | `src/compartido/config/entorno.ts` | Compartido | Listo | Valida las variables de entorno con Zod una sola vez; `entorno()` |
| Errores | `src/compartido/errores.ts` | Compartido | Listo | `ErrorAplicacion` con código estable y mensaje en español |
| Resultado | `src/compartido/resultado.ts` | Compartido | Listo | `Resultado<T>`, `exito()`, `fallo()` |
| accionProtegida | `src/app/acciones/proteger.ts` | Presentación | Listo | Envoltorio de toda server action: sesión → Zod → caso de uso → `Resultado` |
| Acciones de sistema | `src/app/acciones/sistema.ts` | Presentación | Listo | `consultarEstado`: ejemplo de referencia del patrón |
| Estado del sistema | `src/aplicacion/sistema/obtener-estado.ts` | Aplicación | Listo | Comprueba que PostgreSQL responde |
| Auth (servidor) | `src/infraestructura/autenticacion/auth.ts` | Infraestructura | Listo | Better Auth: Google, correo permitido (`validateUserInfo` + hook de sesión) |
| Auth (cliente) | `src/infraestructura/autenticacion/cliente.ts` | Infraestructura | Listo | `clienteAuth` para ingresar y salir desde el navegador |
| Sesión (DAL) | `src/infraestructura/autenticacion/sesion.ts` | Infraestructura | Listo | `obtenerUsuario()`, `requerirUsuario()` |
| Prisma | `src/infraestructura/persistencia/prisma.ts` | Infraestructura | Listo | `db()`: cliente único con adaptador `pg` |
| Cifrado | `src/infraestructura/seguridad/cifrado.ts` | Infraestructura | Listo | AES-256-GCM, formato `v1:iv:tag:datos` |
| Credenciales | `src/infraestructura/seguridad/credenciales.ts` | Infraestructura | Listo | Cifra y descifra con la llave del entorno |
| Proxy | `src/proxy.ts` | Presentación | Listo | Redirección optimista a `/ingresar` si no hay cookie |
| Conexión (modelo) | `src/dominio/conexion/conexion.ts` | Dominio | Listo | Tipos `Conexion`, `TipoConexion`, `EdicionFirestore` |
| FuenteDeDatos | `src/dominio/fuente-datos/fuente-datos.ts` | Dominio | Listo (puerto) | Interfaz que implementan emulador y producción |
| Valores planos | `src/dominio/fuente-datos/valores.ts` | Dominio | Listo | `ValorPlano`, `DocumentoPlano` |
| Adaptadores Firestore | `src/infraestructura/firestore/` | Infraestructura | Fase 2 | Emulador y Standard |
| Mapeo de tipos | `src/infraestructura/mapeo/` | Infraestructura | Fase 2 | Firestore ⇄ valores planos |
| Lenguaje | `src/dominio/lenguaje/` | Dominio | Fase 3 | Lexer y parser Chevrotain, AST, errores |
| Planificador | `src/dominio/planificador/` | Dominio | Fase 3 | Plan nativo/memoria, estimación de lecturas |
| Ejecutor en memoria | `src/infraestructura/memoria/` | Infraestructura | Fase 6 | JOIN, GROUP BY, HAVING, DISTINCT |
| Esquema inferido | `src/dominio/esquema/` | Dominio | Fase 6 | Campos, tipos, presencia, relaciones |

## Componentes de interfaz

### Regla de importación

Importar win95ui **siempre** desde `@/ui/win95`, nunca desde `"win95ui"`. Motivo: win95ui 0.1.5 no declara `"use client"` y varios componentes usan hooks, así que fallan en Server Components. `src/ui/win95.ts` los marca como componentes de cliente. Next.js no admite `export *` en un archivo `"use client"`, por eso cada componente se lista a mano: al agregar uno nuevo a win95ui, agregarlo ahí.

Los estilos se cargan una vez en `src/app/layout.tsx` (`import "win95ui/styles.css"`), y `ThemeProvider` envuelve la app con la clase `w95-root`.

### win95ui en uso

| Componente | Dónde | Notas |
| --- | --- | --- |
| `ThemeProvider` | `src/app/layout.tsx` | Clase `w95-root` para aplicar tipografía y tokens |
| `Window` | Ingreso, consola | `title`, `width` |
| `Button` | Ingreso, salir, panel de estado | `primary` para el botón por defecto |
| `Taskbar` | `src/app/(app)/layout.tsx` | Hijos = zona central (usuario y salir); `showClock` |
| `GroupBox` | Panel de estado | `label` |

### win95ui planificado

| Componente | Uso previsto | Fase | Limitación actual (0.1.5) |
| --- | --- | --- | --- |
| `DataGrid` | Tabla de resultados | 2 | Renderiza todas las filas; paginar de 50 a 100 hasta publicar la versión virtualizada |
| `TreeView` | Árbol de colecciones | 2 | Sin `onExpand`; cargar subcolecciones en `onSelect` y reconstruir `nodes` |
| `Tabs` | Pestañas de consultas | 3 | — |
| `MenuBar`, `Menu` | Menú de la consola | 3 | — |
| `StatusBar` | Lecturas, duración, conexión activa | 3 | — |
| `MessageBox` | Confirmación de escrituras en producción | 5 | — |
| `TextField`, `Select`, `Checkbox` | Formulario de conexiones | 2 | — |
| `ProgressBar` | Copiar al emulador | 6 | — |

### Componentes propios (`src/ui/`)

| Componente | Fase | Qué hace |
| --- | --- | --- |
| `win95.ts` | 1 | Puente a win95ui (ver arriba) |
| `TablaResultados` | 2 | Envuelve `DataGrid`; único archivo a cambiar al publicar la versión virtualizada |
| `ArbolColecciones` | 2 | Envuelve `TreeView` con carga perezosa por selección |
| `EditorConsulta` | 3 | Monaco cargado solo en cliente, lenguaje propio, tema win95 |
| `Divisor` | 2 | Paneles redimensionables mientras win95ui no tenga `Splitter` |
| `BadgeProduccion` | 4 | Indicador rojo "PRODUCCIÓN" (estilo `.badge-produccion` ya en `globals.css`) |

### Pendientes en win95ui

Mejoras a hacer en la librería (repositorio de win95ui), detectadas al integrarla:

1. **Publicar el `DataGrid` virtualizado** (ya creado, pendiente de npm).
2. **Agregar `"use client"`** al inicio de los componentes con hooks, para poder usarlos directo en Server Components.
3. **`Taskbar`: inicializar el reloj en `useEffect`.** Hoy usa `new Date()` al renderizar y Next.js 16 con Cache Components exige envolverlo en `<Suspense>`.
4. **`TreeView`: agregar `onExpand`** para carga perezosa de nodos.
5. **Agregar `Splitter`** para paneles redimensionables.
