# Instrucciones para Crear Usuario Administrador

## 📋 Pasos para Configurar el Usuario Admin

### 1. Crear la Tabla de Usuarios en la Base de Datos

Primero, ejecuta el script SQL para crear la tabla de usuarios:

```sql
-- Ejecuta este script en tu base de datos MySQL (phpMyAdmin o similar)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Ubicación del script**: `backend/sql/create_users_table.sql`

### 2. Instalar Dependencias del Backend

Asegúrate de tener instaladas las dependencias necesarias:

```bash
cd backend
npm install
```

Esto instalará `bcrypt` y `jsonwebtoken` que son necesarios para la autenticación.

### 3. Configurar Variables de Entorno (Opcional)

Puedes personalizar las credenciales del admin en el archivo `.env`:

```env
# Credenciales del Admin (opcional, tiene valores por defecto)
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@lidutech.net
ADMIN_PASSWORD=admin123

# Secret para JWT (IMPORTANTE: Cambia esto en producción)
JWT_SECRET=tu-secret-key-super-segura-cambiar-en-produccion
```

**⚠️ IMPORTANTE**: Si no configuras estas variables, se usarán los valores por defecto:
- Usuario: `admin`
- Email: `admin@lidutech.net`
- Contraseña: `admin123`

### 4. Crear el Usuario Administrador

Ejecuta el script de creación:

```bash
cd backend
npm run create-admin
```

O directamente:

```bash
node scripts/createAdmin.js
```

### 5. Verificar la Creación

El script te mostrará:
- ✅ Confirmación de que el usuario fue creado
- 📋 Las credenciales del admin
- ⚠️ Recordatorio de cambiar la contraseña

### 6. Iniciar Sesión

1. Abre la aplicación en tu navegador
2. Usa las credenciales mostradas por el script
3. **Cambia la contraseña inmediatamente** después del primer inicio de sesión

---

## 🔒 Seguridad

### Cambiar la Contraseña del Admin

Actualmente, el sistema no tiene una interfaz para cambiar contraseñas. Para cambiar la contraseña del admin, puedes:

**Opción 1: Desde la base de datos**
```sql
-- Primero, genera un hash de la nueva contraseña usando Node.js:
-- node -e "const bcrypt = require('bcrypt'); bcrypt.hash('nueva-contraseña', 10).then(h => console.log(h))"

-- Luego actualiza en la BD:
UPDATE users SET password = 'hash-generado-aqui' WHERE username = 'admin';
```

**Opción 2: Eliminar y recrear**
```bash
# Elimina el admin existente desde la BD
DELETE FROM users WHERE username = 'admin';

# Luego ejecuta el script de nuevo
npm run create-admin
```

---

## 🐛 Solución de Problemas

### Error: "Table 'users' doesn't exist"
- Ejecuta primero el script SQL para crear la tabla (paso 1)

### Error: "Cannot find module 'bcrypt'"
- Ejecuta `npm install` en el directorio `backend`

### Error: "Ya existe un usuario administrador"
- El script detecta si ya existe un admin y no crea duplicados
- Si quieres recrearlo, elimina el usuario de la BD primero

### Error de conexión a la base de datos
- Verifica que el archivo `.env` tenga las credenciales correctas
- Asegúrate de que MySQL esté corriendo

---

## 📝 Notas

- El script verifica si ya existe un admin antes de crear uno nuevo
- La contraseña se hashea con bcrypt antes de guardarse
- El token JWT expira en 7 días
- Puedes crear múltiples usuarios admin si lo necesitas (cámbiales el `role` a 'admin' en la BD)

---

¿Necesitas ayuda? Revisa los logs del servidor para más detalles.

