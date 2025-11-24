require('dotenv').config();
const db = require('../database');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

async function createAdmin() {
  try {
    // Verificar si ya existe un admin
    const [existingAdmins] = await db.execute(
      'SELECT * FROM users WHERE role = ?',
      ['admin']
    );

    if (existingAdmins.length > 0) {
      console.log('⚠️  Ya existe un usuario administrador en la base de datos.');
      console.log('Usuarios admin existentes:');
      existingAdmins.forEach(admin => {
        console.log(`  - ${admin.username} (${admin.email})`);
      });
      return;
    }

    // Datos del admin por defecto
    const adminData = {
      id: uuidv4(),
      username: process.env.ADMIN_USERNAME || 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@lidutech.net',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin'
    };

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(adminData.password, 10);

    // Insertar admin
    await db.execute(
      'INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [adminData.id, adminData.username, adminData.email, hashedPassword, adminData.role]
    );

    console.log('✅ Usuario administrador creado exitosamente!');
    console.log('📋 Credenciales:');
    console.log(`   Usuario: ${adminData.username}`);
    console.log(`   Email: ${adminData.email}`);
    console.log(`   Contraseña: ${adminData.password}`);
    console.log('\n⚠️  IMPORTANTE: Cambia la contraseña después del primer inicio de sesión!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear usuario administrador:', error);
    process.exit(1);
  }
}

createAdmin();

