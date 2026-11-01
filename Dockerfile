# Imagen de la app para Coolify. Usa la salida "standalone" de Next.js.
# Construcción: docker build -t firestore-sql .

# ─── Dependencias ─────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS dependencias
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
# postinstall ejecuta `prisma generate`
RUN npm ci

# ─── Build ────────────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=dependencias /app/node_modules ./node_modules
COPY . .
# Llave estable de server actions: Coolify la pasa como build arg (ver docs/despliegue.md).
ARG NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
ENV NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=$NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
RUN npm run build

# ─── Migraciones (imagen auxiliar con el CLI de Prisma) ───────────────────
FROM node:22-bookworm-slim AS migraciones
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=dependencias /app/node_modules ./node_modules
COPY package.json prisma.config.ts ./
COPY prisma ./prisma

# ─── Ejecución ────────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS ejecucion
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* \
  && groupadd --system --gid 1001 app && useradd --system --uid 1001 --gid app app

# Servidor standalone + estáticos (standalone no los incluye).
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
# CLI de Prisma y migraciones para aplicar al arrancar.
COPY --from=migraciones --chown=app:app /app /migraciones

USER app
EXPOSE 3000
# Aplica migraciones pendientes y arranca. Si una migración falla, el contenedor no arranca.
CMD ["sh", "-c", "cd /migraciones && npx prisma migrate deploy && cd /app && node server.js"]
