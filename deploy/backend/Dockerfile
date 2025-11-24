FROM node:20-alpine AS base

WORKDIR /app

# Instalar dependencias usando los archivos de bloqueo para asegurar versiones
COPY backend/package*.json ./
RUN npm install --omit=dev

# Copiar el resto de los archivos del backend
COPY backend/ .

ENV NODE_ENV=production
ENV API_PORT=3001

EXPOSE 3001

CMD ["node", "server.js"]

