# Despliegue en el VPS (Coolify)

Tres piezas en el VPS: la app (Dockerfile del repo), PostgreSQL y el emulador de Firestore. Delante, Cloudflare Access.

## 1. PostgreSQL

1. En Coolify, crear un recurso **PostgreSQL** (por ejemplo `firestore-sql-db`).
2. Copiar la URL de conexión **interna** (red de Docker): será `DATABASE_URL`.
3. Incluir la base en el respaldo diario a MinIO, igual que las demás.

## 2. Cliente OAuth de Google

1. Google Cloud Console → APIs y servicios → Credenciales → Crear ID de cliente OAuth (aplicación web).
2. URIs de redirección autorizadas:
   - `https://<tu-dominio>/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` (desarrollo)
3. Copiar `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.

## 3. Emulador de Firestore

1. En Coolify, nuevo recurso desde este repositorio con **Dockerfile** `docker/emulador/Dockerfile` y contexto `docker/emulador`.
2. **No asignar dominio ni publicar puertos.** Solo debe ser alcanzable por la app dentro de la red de Docker (puerto 8080).
3. Montar un volumen persistente en `/emulador/datos`.
4. Anotar el nombre del servicio en la red interna: será el `emuladorHost` de la conexión tipo EMULADOR (por ejemplo `firestore-sql-emulador:8080`).

## 4. App

1. Nuevo recurso desde este repositorio, rama `main`, build pack **Dockerfile** (raíz).
2. Puerto expuesto: `3000`.
3. Variables de entorno (ver `.env.example`):

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | URL interna del PostgreSQL del paso 1 |
| `BETTER_AUTH_SECRET` | `openssl rand -hex 32` |
| `BETTER_AUTH_URL` | `https://<tu-dominio>` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Del paso 2 |
| `CORREO_PERMITIDO` | Tu correo |
| `LLAVE_CIFRADO` | `openssl rand -base64 32`; guardarla también en un gestor de contraseñas |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | `openssl rand -base64 32`; marcarla como **build variable** en Coolify |

4. Asignar el dominio. Al arrancar, el contenedor ejecuta `prisma migrate deploy` y luego el servidor. Si una migración falla, no arranca.

## 5. Cloudflare Access

1. El dominio debe estar en Cloudflare con el proxy activado (nube naranja).
2. Zero Trust → Access → Applications → Add an application → **Self-hosted**.
3. Dominio de la app; política **Allow** con regla *Emails* = tu correo.
4. Método de identidad: Google o código por correo (One-time PIN).

Resultado: para llegar a la app primero pasas Cloudflare Access y luego el login de Google de la app.

## Verificación después de desplegar

- [ ] `https://<tu-dominio>` sin sesión de Cloudflare muestra la pantalla de Cloudflare Access.
- [ ] Tras Access, `/` redirige a `/ingresar`.
- [ ] Ingresar con el correo permitido lleva a `/consola`; "Comprobar base de datos" responde.
- [ ] Ingresar con otro correo de Google es rechazado.
- [ ] El emulador no responde desde fuera del VPS en ningún puerto.

## Actualizaciones

Cada push a `main` dispara un nuevo despliegue (si se activa el webhook en Coolify). Mantener `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` fija entre despliegues.
