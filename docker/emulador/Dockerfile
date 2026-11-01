# Emulador de Firestore para el modo "Datos locales".
# Requiere Java 21: firebase-tools 15 eliminó el soporte de versiones anteriores.
# NUNCA publicar su puerto a internet: el emulador no tiene autenticación.
FROM eclipse-temurin:21-jre

ARG FIREBASE_TOOLS_VERSION=15.34.2
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates gnupg \
  && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && npm install -g firebase-tools@${FIREBASE_TOOLS_VERSION} \
  && apt-get purge -y gnupg && rm -rf /var/lib/apt/lists/*

WORKDIR /emulador
COPY firebase.json ./firebase.json
# Descarga el JAR del emulador durante el build para que el arranque no dependa de internet.
RUN firebase setup:emulators:firestore

# Los datos persisten en este volumen: se importan al iniciar y se exportan al apagar.
VOLUME ["/emulador/datos"]
EXPOSE 8080

# Proyecto "demo-*": Firebase lo trata como proyecto ficticio y nunca contacta servicios reales.
ENV PROYECTO=demo-local
CMD ["sh", "-c", "mkdir -p /emulador/datos && firebase emulators:start --only firestore --project \"$PROYECTO\" --import=/emulador/datos --export-on-exit=/emulador/datos"]
