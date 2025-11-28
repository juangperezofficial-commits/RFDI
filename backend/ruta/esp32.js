const express = require('express');
const router = express.Router();
const esp32Service = require('../services/esp32Service');
const Registro = require('../models/Registro');
const Alumno = require('../models/Alumno');
const Maestro = require('../models/Maestro');

// Detectar puertos COM disponibles
router.get('/ports', async (req, res) => {
  try {
    const ports = await esp32Service.detectPorts();
    res.json({ success: true, ports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Conectar a ESP32
router.post('/connect', async (req, res) => {
  try {
    const { port, baudRate } = req.body;
    const result = await esp32Service.connect(port, baudRate || 115200);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Desconectar ESP32
router.post('/disconnect', async (req, res) => {
  try {
    await esp32Service.disconnect();
    res.json({ success: true, message: 'Desconectado' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Estado de la conexión
router.get('/status', (req, res) => {
  const status = esp32Service.getStatus();
  res.json(status);
});

// Esperar lectura de tarjeta RFID (para registro y asistencias)
router.post('/wait-card', async (req, res) => {
  try {
    const { timeout = 30000 } = req.body;
    
    // Verificar que ESP32 esté conectado
    const status = esp32Service.getStatus();
    if (!status.isConnected) {
      return res.status(400).json({
        success: false,
        message: 'ESP32 no está conectado'
      });
    }

    // Solicitar lectura de tarjeta al ESP32
    const cardData = await esp32Service.waitForCard(timeout);
    
    if (!cardData || !cardData.rfid) {
      return res.json({
        success: false,
        message: 'No se detectó ninguna tarjeta'
      });
    }

    if (cardData.usuario) {
      // Usuario encontrado - devolver datos completos
      return res.json({
        success: true,
        usuario: cardData.usuario
      });
    } else {
      // Tarjeta detectada pero usuario no registrado
      return res.json({
        success: true,
        rfid: cardData.rfid,
        usuario: null,
        message: 'Tarjeta detectada pero no está registrada en el sistema'
      });
    }
  } catch (error) {
    console.error('Error esperando tarjeta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al leer tarjeta RFID',
      error: error.message
    });
  }
});

// Enviar comando a ESP32
router.post('/command', async (req, res) => {
  try {
    const { command } = req.body;
    const result = await esp32Service.sendCommand(command);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Obtener asistencias (con filtros y paginación)
router.get('/asistencias', async (req, res) => {
  try {
    const { tipo, fecha, nombre, page = 1, limit = 25 } = req.query;
    
    let query = {};
    
    if (tipo) query.tipo = tipo;
    if (nombre) query.nombre = new RegExp(nombre, 'i');
    if (fecha) {
      const startDate = new Date(fecha);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(fecha);
      endDate.setHours(23, 59, 59, 999);
      query.fecha = { $gte: startDate, $lte: endDate };
    }
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Obtener total de registros
    const total = await Registro.countDocuments(query);
    
    // Obtener registros paginados
    const asistencias = await Registro.find(query)
      .sort({ fecha: -1 })
      .skip(skip)
      .limit(limitNum);
    
    res.json({ 
      success: true, 
      asistencias,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Estadísticas de asistencias
router.get('/estadisticas', async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const totalHoy = await Registro.countDocuments({ 
      fecha: { $gte: hoy } 
    });
    
    const alumnosHoy = await Registro.countDocuments({ 
      fecha: { $gte: hoy },
      tipo: 'alumno'
    });
    
    const maestrosHoy = await Registro.countDocuments({ 
      fecha: { $gte: hoy },
      tipo: 'maestro'
    });
    
    const entradasHoy = await Registro.countDocuments({ 
      fecha: { $gte: hoy },
      accion: 'entrada'
    });
    
    const salidasHoy = await Registro.countDocuments({ 
      fecha: { $gte: hoy },
      accion: 'salida'
    });
    
    res.json({
      success: true,
      estadisticas: {
        totalHoy,
        alumnosHoy,
        maestrosHoy,
        entradasHoy,
        salidasHoy,
        dentroDelSistema: entradasHoy - salidasHoy
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
