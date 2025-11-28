const express = require('express');
const router = express.Router();
const Registro = require('../models/Registro');
const Alumno = require('../models/Alumno');
const Maestro = require('../models/Maestro');

// Obtener todos los registros
router.get('/', async (req, res) => {
  try {
    const { limit = 50, tipo, fecha } = req.query;
    let query = {};
    
    if (tipo) query.tipo = tipo;
    if (fecha) {
      const startDate = new Date(fecha);
      const endDate = new Date(fecha);
      endDate.setHours(23, 59, 59, 999);
      query.fecha = { $gte: startDate, $lte: endDate };
    }
    
    const registros = await Registro.find(query)
      .sort({ fecha: -1 })
      .limit(parseInt(limit));
    
    res.json(registros);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener registros', error: error.message });
  }
});

// Obtener registro por ID
router.get('/:id', async (req, res) => {
  try {
    const registro = await Registro.findById(req.params.id);
    if (!registro) {
      return res.status(404).json({ message: 'Registro no encontrado' });
    }
    res.json(registro);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener registro', error: error.message });
  }
});

// Crear nuevo registro (entrada/salida)
router.post('/', async (req, res) => {
  try {
    const { rfid, accion, ubicacion } = req.body;
    
    if (!rfid || !accion) {
      return res.status(400).json({ message: 'RFID y acción son requeridos' });
    }
    
    // Buscar si es alumno o maestro
    let usuario = await Alumno.findOne({ rfid: rfid.toUpperCase(), activo: true });
    let tipo = 'alumno';
    
    if (!usuario) {
      usuario = await Maestro.findOne({ rfid: rfid.toUpperCase(), activo: true });
      tipo = 'maestro';
    }
    
    if (!usuario) {
      return res.status(404).json({ 
        message: 'Usuario no encontrado o inactivo',
        rfid: rfid.toUpperCase()
      });
    }
    
    // Crear registro
    const registro = new Registro({
      rfid: rfid.toUpperCase(),
      tipo,
      nombre: usuario.nombre,
      accion,
      ubicacion: ubicacion || 'Sala Principal'
    });
    
    await registro.save();
    
    res.status(201).json({
      message: `${accion === 'entrada' ? 'Entrada' : 'Salida'} registrada correctamente`,
      registro,
      usuario: {
        nombre: usuario.nombre,
        tipo,
        info: tipo === 'alumno' ? usuario.carrera : usuario.departamento
      }
    });
  } catch (error) {
    res.status(400).json({ message: 'Error al crear registro', error: error.message });
  }
});

// Obtener estadísticas
router.get('/stats/resumen', async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const registrosHoy = await Registro.countDocuments({ fecha: { $gte: hoy } });
    const entradasHoy = await Registro.countDocuments({ fecha: { $gte: hoy }, accion: 'entrada' });
    const salidasHoy = await Registro.countDocuments({ fecha: { $gte: hoy }, accion: 'salida' });
    
    res.json({
      registrosHoy,
      entradasHoy,
      salidasHoy,
      personasDentro: entradasHoy - salidasHoy
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// Eliminar registro
router.delete('/:id', async (req, res) => {
  try {
    const registro = await Registro.findByIdAndDelete(req.params.id);
    if (!registro) {
      return res.status(404).json({ message: 'Registro no encontrado' });
    }
    res.json({ message: 'Registro eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar registro', error: error.message });
  }
});

module.exports = router;
