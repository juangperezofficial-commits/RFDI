const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('🔐 Intento de login:', { username });

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Usuario y contraseña son requeridos'
      });
    }

    // Buscar usuario
    const usuario = await Usuario.findOne({ 
      username: username.toLowerCase(),
      activo: true 
    });

    if (!usuario) {
      console.log('❌ Usuario no encontrado:', username);
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verificar contraseña (comparación directa - en producción usar bcrypt)
    if (usuario.password !== password) {
      console.log('❌ Contraseña incorrecta para:', username);
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
      });
    }

    console.log('✅ Login exitoso:', username);

    // Login exitoso
    res.json({
      success: true,
      message: 'Login exitoso',
      usuario: {
        id: usuario._id,
        username: usuario.username,
        nombre: usuario.nombre,
        rol: usuario.rol
      }
    });
  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
});

// Verificar sesión
router.get('/verify', (req, res) => {
  // Verificar si hay usuario en sessionStorage del cliente
  res.json({
    success: true,
    message: 'Sesión válida'
  });
});

// Logout
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout exitoso'
  });
});

// Crear usuario inicial (solo para setup)
router.post('/setup', async (req, res) => {
  try {
    // Verificar si ya existe el usuario admin
    const existeAdmin = await Usuario.findOne({ username: 'admin' });
    
    if (existeAdmin) {
      return res.status(400).json({
        success: false,
        message: 'El usuario administrador ya existe'
      });
    }

    // Crear usuario admin
    const adminUser = new Usuario({
      username: 'admin',
      password: 'itslibres',
      nombre: 'Administrador',
      rol: 'admin',
      activo: true
    });

    await adminUser.save();

    console.log('✅ Usuario administrador creado exitosamente');

    res.json({
      success: true,
      message: 'Usuario administrador creado exitosamente',
      usuario: {
        username: adminUser.username,
        nombre: adminUser.nombre,
        rol: adminUser.rol
      }
    });
  } catch (error) {
    console.error('❌ Error creando usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error creando usuario',
      error: error.message
    });
  }
});

module.exports = router;
