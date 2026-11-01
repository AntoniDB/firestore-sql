# Seguridad

La app guarda cuentas de servicio con acceso total a bases de producción en un servidor público. Las reglas de este documento son obligatorias desde la Fase 1.

## Capas de protección

| Capa | Qué protege | Dónde |
| --- | --- | --- |
| Cloudflare Access | Nadie ve la app sin pasar el filtro de Cloudflare con el correo autorizado | Panel de Cloudflare (ver [despliegue.md](despliegue.md)) |
| Better Auth + correo permitido | Solo `CORREO_PERMITIDO` puede crear cuenta y abrir sesión | `src/infraestructura/autenticacion/auth.ts` |
| Verificación por petición | Cada lectura de sesión vuelve a comparar el correo | `src/infraestructura/autenticacion/sesion.ts` |
| `accionProtegida()` | Cada server action verifica sesión y valida entrada | `src/app/acciones/proteger.ts` |
| Cifrado de credenciales | Una copia de la base no expone las cuentas de servicio | `src/infraestructura/seguridad/` |
| Modo producción | Solo lectura por defecto, confirmación y auditoría | Fases 4 y 5 |

## Autenticación

- Único método: Google. Email y contraseña desactivados.
- El correo se valida en **tres puntos**:
  1. `user.validateUserInfo` de Better Auth: compuerta oficial al crear el usuario, al vincular una cuenta y en cada ingreso con Google (con el correo fresco del proveedor). Fuera de un endpoint de Better Auth falla cerrada.
  2. `databaseHooks.session.create.before`: ninguna sesión se crea para otro correo, aunque el usuario exista en la base.
  3. `obtenerUsuario()`: cada lectura de sesión vuelve a comparar el correo.
- Sesión de 7 días, renovada una vez al día.
- `src/proxy.ts` solo hace una redirección **optimista** (mira si existe la cookie). No es una barrera de seguridad.

## Server actions

Una server action es un endpoint POST que cualquiera puede llamar sin pasar por la interfaz. Por eso:

- **Toda** server action se define con `accionProtegida(esquemaZod, manejador)`. Sin excepciones.
- El usuario sale de la sesión del servidor, nunca de un argumento.
- Un ID que envía el cliente (por ejemplo, de conexión) es solo un selector: el caso de uso comprueba que pertenece al usuario.
- Los errores internos devuelven `ERROR_INTERNO` sin detalle; el detalle va solo al log del servidor.
- Las respuestas contienen solo lo que la interfaz muestra, nunca registros completos de la base.

Ejemplo de referencia: `src/app/acciones/sistema.ts`.

## Credenciales de Firestore

- El JSON de la cuenta de servicio se guarda cifrado en `conexion.credencialCifrada` con AES-256-GCM: IV aleatorio de 12 bytes por cifrado y etiqueta de autenticación que detecta alteraciones.
- Formato versionado `v1:iv:tag:datos`, para poder rotar algoritmo o llave.
- La llave maestra (`LLAVE_CIFRADO`) vive solo en las variables de entorno de Coolify; nunca en la base ni en el repositorio. **Si se pierde, las credenciales guardadas no se pueden recuperar.**
- Se descifra solo en memoria del servidor al abrir la conexión. Nunca se devuelve al navegador.
- Recomendado: una cuenta de servicio por proyecto con el rol mínimo necesario (empezar con solo lectura: `roles/datastore.viewer`).

## Reglas de código

- Todo módulo que use secretos, Prisma, Better Auth o el Admin SDK lleva `import "server-only"`.
- Ninguna variable secreta usa el prefijo `NEXT_PUBLIC_`.
- No poner secretos ni datos personales en claves de caché (`use cache`) ni en `cacheTag`: se guardan en texto plano.
- El emulador de Firestore no tiene autenticación: su puerto nunca se publica a internet.

## Modo producción (Fases 4 y 5)

- Solo lectura por defecto; las escrituras requieren activar un interruptor por sesión.
- Toda escritura muestra una vista previa de los documentos afectados y pide confirmación.
- Registro en `auditoria`: fecha, conexión, consulta y documentos afectados.
- `LIMITE` por defecto, `EXPLICAR` y contador de lecturas para evitar barridos de colecciones.
- Límite de peticiones por minuto en las acciones que leen de producción.
