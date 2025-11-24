# Guía de Despliegue - Generador de Facturas Pro

## 📋 Resumen

Tu base de datos **es remota** (hosting compartido). Puedes compilar y subir el proyecto a tu hosting. Esta guía te explica cómo hacerlo.

---

## 🚀 Despliegue Automatizado con Dokploy

Si tu VPS usa Dokploy, este repositorio ya incluye todo lo necesario en `deploy/`:

1. **Archivos clave**
   - `deploy/dokploy.yaml`: define los servicios `backend` y `frontend`.
   - `deploy/backend/Dockerfile`: construye la API Node.js.
   - `deploy/frontend/Dockerfile`: compila el frontend y crea la imagen de Nginx.
   - `deploy/frontend/nginx.conf`: configura el proxy `/api` hacia el backend interno.
2. **Variables de entorno**
   - Asegúrate de tener el archivo `backend/.env` con las credenciales correctas.
   - En Dokploy puedes subir ese `.env` o definir las variables manualmente.
3. **Pasos para desplegar**
   ```bash
   # Desde tu máquina local
   dokploy stack deploy deploy/dokploy.yaml
   ```
   - El servicio `frontend` se expone en el puerto `8080` y el `backend` en `3001`. Ajusta los puertos en `deploy/dokploy.yaml` si necesitas otros valores.
4. **Usuario administrador**
   - Después del primer despliegue ejecuta `npm run create-admin` dentro del servicio `backend` usando la consola de Dokploy (`dokploy stack exec backend npm run create-admin`).

Puedes editar `deploy/dokploy.yaml` si deseas agregar certificados, dominios o integrar una base de datos adicional dentro del stack.

---

## 🗄️ Configuración de Base de Datos

Tu base de datos está en un servidor remoto. El archivo `.env` en `backend/.env` ya está configurado con:
- **DB_HOST**: `localhost` (cuando el backend corre en el mismo servidor)
- **DB_USER**: `u662688388_admin_f`
- **DB_NAME**: `u662688388_facturador`

**Nota importante**: Si ejecutas el backend desde tu máquina local para probar, necesitarás cambiar `DB_HOST` al hostname remoto de MySQL (ej: `mysql.tudominio.com` o la IP del servidor). Pero cuando subas el backend al hosting, debe ser `localhost`.

---

## 🚀 Proceso de Despliegue

### Paso 1: Compilar el Frontend

1. **Instala las dependencias** (si no lo has hecho):
   ```bash
   npm install
   ```

2. **Compila el proyecto**:
   ```bash
   npm run build
   ```

3. Esto creará una carpeta `dist` con los archivos estáticos optimizados.

### Paso 2: Configurar el Backend para Producción

1. **Asegúrate de que el `.env` esté configurado correctamente** en `backend/.env`:
   ```
   DB_HOST=localhost
   DB_USER=u662688388_admin_f
   DB_PASSWORD=h8UI/no0dpF;
   DB_NAME=u662688388_facturador
   DB_PORT=3306
   API_PORT=3001
   ```

2. **Instala las dependencias del backend** (si no lo has hecho):
   ```bash
   cd backend
   npm install --production
   ```

### Paso 3: Subir Archivos al Hosting

#### Opción A: Despliegue en cPanel con Node.js

1. **Subir el Backend**:
   - Ve a cPanel → "Setup Node.js App"
   - Crea una nueva aplicación Node.js
   - Sube los archivos del directorio `backend` (excluyendo `node_modules`)
   - Configura las variables de entorno en la interfaz de cPanel:
     - `DB_HOST=localhost`
     - `DB_USER=u662688388_admin_f`
     - `DB_PASSWORD=h8UI/no0dpF;`
     - `DB_NAME=u662688388_facturador`
     - `DB_PORT=3306`
     - `API_PORT=3001`
   - Establece el archivo de inicio como `server.js`
   - Ejecuta `npm install --production` desde la terminal de cPanel o SSH
   - Inicia la aplicación

2. **Subir el Frontend**:
   - Sube el contenido de la carpeta `dist` a `public_html` (o al subdirectorio donde quieras desplegar)
   - Si despliegas en un subdirectorio (ej: `public_html/facturador/`), asegúrate de configurar el `base` en `vite.config.ts` antes de compilar:
     ```typescript
     export default defineConfig({
       base: '/facturador/', // Ajusta según tu subdirectorio
       // ... resto de la configuración
     });
     ```

#### Opción B: Despliegue Manual vía FTP/SSH

1. **Backend**:
   - Sube la carpeta `backend` completa (sin `node_modules`)
   - Conéctate por SSH y ejecuta `npm install --production` en el directorio del backend
   - Configura un proceso manager como PM2 para mantener el servidor corriendo:
     ```bash
     npm install -g pm2
     pm2 start server.js --name "facturador-backend"
     pm2 save
     pm2 startup
     ```

2. **Frontend**:
   - Sube el contenido de `dist` al directorio web público

### Paso 4: Configurar el Frontend para Apuntar al Backend

Si el backend está en un dominio/subdominio diferente, actualiza la URL en los servicios:

**Archivo**: `services/invoiceService.ts` (y otros servicios similares)
```typescript
// Cambia esto:
const API_BASE_URL = '/api';

// Por esto (ajusta la URL según tu configuración):
const API_BASE_URL = 'https://api.tudominio.com/api';
// O si está en el mismo dominio pero diferente puerto:
const API_BASE_URL = 'https://tudominio.com:3001/api';
```

**Alternativa**: Si el backend y frontend están en el mismo dominio, puedes configurar un proxy en el servidor web (Apache/Nginx) para redirigir `/api/*` al backend.

---

## 🔧 Configuración Adicional

### Si usas un Subdirectorio

Si despliegas el frontend en un subdirectorio (ej: `tudominio.com/facturador/`):

1. **Actualiza `vite.config.ts`** antes de compilar:
   ```typescript
   export default defineConfig({
     base: '/facturador/',
     // ... resto
   });
   ```

2. **Crea un `.htaccess`** en el directorio del frontend (si usas Apache):
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /facturador/
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /facturador/index.html [L]
   </IfModule>
   ```

### Variables de Entorno en Producción

En cPanel, configura las variables de entorno en la sección "Setup Node.js App" → "Environment Variables" de tu aplicación Node.js.

---

## ✅ Verificación Post-Despliegue

1. **Verifica que el backend esté corriendo**:
   - Accede a `https://tu-backend-url.com/api/clients` (debería devolver datos o un array vacío)

2. **Verifica que el frontend cargue correctamente**:
   - Abre tu sitio web en el navegador
   - Revisa la consola del navegador (F12) para errores de conexión

3. **Prueba las funcionalidades**:
   - Crear un cliente
   - Crear una factura
   - Generar PDF

---

## 🐛 Solución de Problemas

### Error: "ECONNREFUSED" al conectar a MySQL

- **Si estás probando localmente**: Cambia `DB_HOST` en `.env` al hostname remoto de MySQL
- **Si está en el servidor**: Asegúrate de que `DB_HOST=localhost` y que MySQL esté corriendo

### El frontend no puede conectar al backend

- Verifica la URL en `API_BASE_URL` en los servicios
- Verifica que CORS esté habilitado en el backend (ya está configurado)
- Verifica que el backend esté corriendo y accesible

### Error 404 en las rutas del frontend

- Si usas `HashRouter` (como en tu `App.tsx`), esto no debería pasar
- Si cambiaste a `BrowserRouter`, configura el `.htaccess` como se muestra arriba

---

## 📝 Resumen de Comandos

```bash
# 1. Compilar frontend
npm run build

# 2. Instalar dependencias del backend (en el servidor)
cd backend
npm install --production

# 3. Iniciar backend (en el servidor, con PM2)
pm2 start server.js --name "facturador-backend"
pm2 save
```

---

## 🎯 Estructura Final en el Hosting

```
public_html/                    # Frontend compilado
  ├── index.html
  ├── assets/
  └── ...

/home/usuario/nodejs/           # Backend (ejemplo de ubicación en cPanel)
  ├── server.js
  ├── database.js
  ├── controllers/
  ├── routes/
  ├── .env
  └── package.json
```

---


