const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');
require('dotenv').config();

const setupAdmin = async () => {
  try {
    // Conectar a MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sistema-rfid';
    await mongoose.connect(mongoURI);
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe el usuario admin
    const existeAdmin = await Usuario.findOne({ username: 'admin' });
    
    if (existeAdmin) {
      console.log('⚠️  El usuario administrador ya existe');
      console.log('📋 Datos del usuario:');
      console.log('   Usuario:', existeAdmin.username);
      console.log('   Nombre:', existeAdmin.nombre);
      console.log('   Rol:', existeAdmin.rol);
      process.exit(0);
    }

    // Crear usuario administrador
    const adminUser = new Usuario({
      username: 'admin',
      password: 'itslibres',
      nombre: 'Administrador',
      rol: 'admin',
      activo: true
    });

    await adminUser.save();

    console.log('✅ Usuario administrador creado exitosamente!');
    console.log('');
    console.log('📋 Credenciales:');
    console.log('   Usuario: admin');
    console.log('   Contraseña: itslibres');
    console.log('');
    console.log('🔐 Ahora puedes iniciar sesión en el sistema');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

setupAdmin();
