# Lenguaje SQL en español

Especificación del dialecto propio de la app. Solo existe dentro del aplicativo: se escribe en Monaco y se ejecuta en el servidor.

## Arquitectura del lenguaje

```
texto → lexer (Chevrotain) → parser → AST → planificador → adaptador (emulador | Standard | memoria)
```

- El AST es lo único que ven el planificador y los adaptadores. El idioma de las palabras clave no llega más allá del lexer.
- Palabras clave sin distinguir mayúsculas, con y sin tilde (`DÓNDE` = `DONDE`, `LÍMITE` = `LIMITE`).
- Errores en español con línea y columna: *"Se esperaba DE después de la lista de campos (línea 1, col. 24)"*.
- Código en `src/dominio/lenguaje/`. No importa Next.js, Firestore ni Prisma.

## Niveles

| Nivel | Fase | Incluye | Ejecución |
| --- | --- | --- | --- |
| Básico | 3 | `SELECCIONAR`, `DE`, `DONDE` (`=`, `<`, `>`, `<=`, `>=`, `<>`, `EN`, `CONTIENE`), `Y`, `ORDENAR POR` (`ASC`/`DESC`), `LIMITE`, `_id`, campos anidados con punto | 1 a 1 con consultas nativas |
| Intermedio | 5 | `O`, `NO`, `COMO 'abc%'` (prefijo), `DE GRUPO`, subcolecciones, `CONTAR`, `SUMA`, `PROMEDIO`, alias `COMO`, `INSERTAR`, `ACTUALIZAR`, `ELIMINAR`, `EXPLICAR` | Nativo, varias consultas combinadas, agregaciones nativas |
| Avanzado | 6 | `ENLAZAR ... EN` (JOIN), `AGRUPAR POR`, `TENIENDO`, `DISTINTO`, subconsultas, `UNIÓN` | En memoria (la base es Standard) |

## Palabras clave

| Español | SQL estándar |
| --- | --- |
| `SELECCIONAR` | `SELECT` |
| `DE` | `FROM` |
| `DE GRUPO` | collection group |
| `DONDE` | `WHERE` |
| `Y` / `O` / `NO` | `AND` / `OR` / `NOT` |
| `EN` (lista) | `IN` |
| `CONTIENE` | `array-contains` |
| `COMO` (patrón) | `LIKE` (solo prefijo `'abc%'`) |
| `COMO` (alias) | `AS` |
| `ES NULO` | campo existe y vale `null` |
| `NO EXISTE` | campo ausente |
| `ORDENAR POR` | `ORDER BY` |
| `ASC` / `DESC` | `ASC` / `DESC` |
| `LIMITE` | `LIMIT` |
| `CONTAR` / `SUMA` / `PROMEDIO` | `COUNT` / `SUM` / `AVG` |
| `ENLAZAR ... EN` | `JOIN ... ON` |
| `AGRUPAR POR` | `GROUP BY` |
| `TENIENDO` | `HAVING` |
| `DISTINTO` | `DISTINCT` |
| `UNIÓN` | `UNION` |
| `INSERTAR EN ... VALORES` | `INSERT INTO ... VALUES` |
| `ACTUALIZAR ... ESTABLECER` | `UPDATE ... SET` |
| `ELIMINAR DE` | `DELETE FROM` |
| `EXPLICAR` | `EXPLAIN` |

## Reglas del dialecto

- `ENLAZAR` para JOIN y `UNIÓN` para UNION, para evitar la ambigüedad de "unir".
- **`ES NULO` ≠ `NO EXISTE`.** En Firestore un filtro excluye los documentos que no tienen el campo; el lenguaje lo hace explícito.
- Subcolecciones: `DE clientes/{id}/pedidos` (una), `DE GRUPO pedidos` (todas las que se llamen así).
- El ID del documento es la columna `_id`; la ruta completa, `_ruta`.
- En producción, si no se escribe `LIMITE`, se aplica **100**.
- Paginación con cursores (`startAfter`), nunca OFFSET: en Firestore los documentos saltados también se cobran.

## Ejemplos

Básico:

```
SELECCIONAR nombre, ciudad, deuda
DE clientes
DONDE ciudad = 'Lima' Y deuda > 1000
ORDENAR POR deuda DESC
LIMITE 50
```

Intermedio:

```
EXPLICAR SELECCIONAR CONTAR(*) COMO total DE GRUPO pagos DONDE estado EN ('PENDIENTE', 'VENCIDO')
```

Avanzado:

```
SELECCIONAR c.nombre, CONTAR(p._id) COMO pedidos
DE clientes c
ENLAZAR pedidos p EN p.clienteId = c._id
DONDE c.ciudad = 'Lima'
AGRUPAR POR c.nombre
ORDENAR POR pedidos DESC
LIMITE 20
```

## Editor

Monaco se carga solo en el cliente (`@monaco-editor/react`). Se registra el lenguaje con: resaltado, autocompletado de colecciones y campos (desde el esquema inferido), marcas de error en la posición exacta que devuelve el parser y un tema que combine con win95ui.

## Pruebas

Cada construcción del lenguaje tiene casos `texto → AST esperado` y `AST → plan esperado` en `tests/dominio/lenguaje/`. Las consultas básicas se comparan contra el resultado del SDK en el emulador.
