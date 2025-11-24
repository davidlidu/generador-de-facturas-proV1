## Etapa de build: compila la aplicación de Vite
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY vite.config.* ./

# Copiar el código fuente necesario para compilar
COPY src ./src
COPY pages ./pages
COPY components ./components
COPY contexts ./contexts
COPY services ./services
COPY utils ./utils
COPY constants.ts ./constants.ts
COPY types.ts ./types.ts
COPY index.html ./index.html
COPY index.tsx ./index.tsx
COPY index.css ./index.css
COPY App.tsx ./App.tsx

RUN npm install && npm run build

## Etapa final: usar Nginx para servir los estáticos
FROM nginx:1.27-alpine

COPY deploy/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

