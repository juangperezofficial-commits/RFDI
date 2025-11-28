const express = require('express');
const router = express.Router();
const Asistencia = require('../models/Asistencia');
const Alumno = require('../models/Alumno');
const Maestro = require('../models/Maestro');
const Salon = require('../models/Salon');

// Función auxiliar para obtener fecha en formato YYYY-MM-DD
const getFechaString = (date = new Date()) => {
  return date.toISOString().split('T')[0];
};

// POST - Registrar asistencia (entrada o salida)
router.post('/registrar', async (req, res) => {
  try {
    const { rfid, salonId, accion } = req.body;

    if (!rfid || !salonId) {
      return res.status(400).json({
        success: false,
        message: 'RFID y Salón son requeridos'
      });
    }

    // Buscar usuario (alumno o maestro)
    let usuario = await Alumno.findOne({ rfid });
    let tipo = 'alumno';
    
    if (!usuario) {
      usuario = await Maestro.findOne({ rfid });
      tipo = 'maestro';
    }

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Buscar información del salón
    const salon = await Salon.findById(salonId);
    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salón no encontrado'
      });
    }

    const fechaHoy = getFechaString();

    // Verificar si ya tiene una entrada activa hoy (sin salida)
    const entradaActiva = await Asistencia.findOne({
      rfid,
      fecha: fechaHoy,
      horaSalida: null
    });

    // Determinar la acción: usar el parámetro accion si se provee, sino automático
    const debeRegistrarSalida = accion ? (accion === 'salida') : !!entradaActiva;

    if (debeRegistrarSalida) {
      if (entradaActiva) {
        // Registrar salida en entrada existente
        await entradaActiva.registrarSalida();
        
        return res.json({
          success: true,
          message: `Salida registrada para ${usuario.nombre}`,
          tipo: 'salida',
          asistencia: entradaActiva
        });
      } else {
        // Intentar registrar salida sin entrada previa
        return res.status(400).json({
          success: false,
          message: 'No hay entrada activa para registrar salida'
        });
      }
    } else {
      // Registrar nueva entrada
      const nuevaAsistencia = new Asistencia({
        rfid: usuario.rfid,
        nombre: usuario.nombre,
        matricula: usuario.matricula,
        tipo,
        carrera: usuario.carrera || null,
        departamento: usuario.departamento || null,
        salonId: salon._id,
        salonNombre: salon.nombre,
        fecha: fechaHoy,
        horaEntrada: new Date()
      });

      await nuevaAsistencia.save();

      return res.json({
        success: true,
        message: `Entrada registrada para ${usuario.nombre} en ${salon.nombre}`,
        tipo: 'entrada',
        asistencia: nuevaAsistencia
      });
    }
  } catch (error) {
    console.error('Error registrando asistencia:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar asistencia',
      error: error.message
    });
  }
});

// GET - Obtener asistencias con filtros
router.get('/', async (req, res) => {
  try {
    const { fecha, tipo, salon, search } = req.query;
    
    let query = {};
    
    // Filtro de fecha
    if (fecha) {
      const hoy = new Date();
      let fechaInicio, fechaFin;
      
      switch(fecha) {
        case 'hoy':
          fechaInicio = getFechaString(hoy);
          fechaFin = fechaInicio;
          break;
        case 'ayer':
          const ayer = new Date(hoy);
          ayer.setDate(ayer.getDate() - 1);
          fechaInicio = getFechaString(ayer);
          fechaFin = fechaInicio;
          break;
        case 'semana':
          const inicioSemana = new Date(hoy);
          inicioSemana.setDate(hoy.getDate() - 7);
          fechaInicio = getFechaString(inicioSemana);
          fechaFin = getFechaString(hoy);
          break;
        case 'mes':
          const inicioMes = new Date(hoy);
          inicioMes.setDate(hoy.getDate() - 30);
          fechaInicio = getFechaString(inicioMes);
          fechaFin = getFechaString(hoy);
          break;
      }
      
      if (fechaInicio === fechaFin) {
        query.fecha = fechaInicio;
      } else {
        query.fecha = { $gte: fechaInicio, $lte: fechaFin };
      }
    }
    
    // Filtro de tipo
    if (tipo) {
      query.tipo = tipo;
    }
    
    // Filtro de salón
    if (salon) {
      query.salonId = salon;
    }
    
    // Búsqueda por texto
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { matricula: { $regex: search, $options: 'i' } }
      ];
    }
    
    const asistencias = await Asistencia.find(query)
      .sort({ horaEntrada: -1 })
      .limit(500);
    
    res.json({
      success: true,
      asistencias
    });
  } catch (error) {
    console.error('Error obteniendo asistencias:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener asistencias',
      error: error.message
    });
  }
});

// GET - Estadísticas del día
router.get('/estadisticas', async (req, res) => {
  try {
    const fechaHoy = getFechaString();
    
    // Total de asistencias hoy
    const totalHoy = await Asistencia.countDocuments({ fecha: fechaHoy });
    
    // Alumnos hoy
    const alumnosHoy = await Asistencia.countDocuments({ 
      fecha: fechaHoy, 
      tipo: 'alumno' 
    });
    
    // Maestros hoy
    const maestrosHoy = await Asistencia.countDocuments({ 
      fecha: fechaHoy, 
      tipo: 'maestro' 
    });
    
    // Personas dentro del edificio (entrada sin salida)
    const dentroDelEdificio = await Asistencia.countDocuments({
      fecha: fechaHoy,
      horaSalida: null
    });
    
    res.json({
      success: true,
      estadisticas: {
        totalHoy,
        alumnosHoy,
        maestrosHoy,
        dentroDelEdificio,
        fecha: fechaHoy
      }
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
});

// GET - Asistencias por salón
router.get('/por-salon/:salonId', async (req, res) => {
  try {
    const { salonId } = req.params;
    const fechaHoy = getFechaString();
    
    const asistencias = await Asistencia.find({
      salonId,
      fecha: fechaHoy
    }).sort({ horaEntrada: -1 });
    
    res.json({
      success: true,
      asistencias
    });
  } catch (error) {
    console.error('Error obteniendo asistencias por salón:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener asistencias',
      error: error.message
    });
  }
});

// GET - Reporte de asistencias con rango de fechas
router.get('/reporte', async (req, res) => {
  try {
    const { fechaInicio, fechaFin, tipo, salon, search, page = 1, limit = 25 } = req.query;
    
    let query = {};
    
    // Filtro de rango de fechas
    if (fechaInicio && fechaFin) {
      query.fecha = { $gte: fechaInicio, $lte: fechaFin };
    } else if (fechaInicio) {
      query.fecha = { $gte: fechaInicio };
    } else if (fechaFin) {
      query.fecha = { $lte: fechaFin };
    }
    
    // Filtro de tipo
    if (tipo) {
      query.tipo = tipo;
    }
    
    // Filtro de salón
    if (salon) {
      query.salonId = salon;
    }
    
    // Búsqueda por texto
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { matricula: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Paginación
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Obtener total de registros
    const total = await Asistencia.countDocuments(query);
    
    // Obtener registros paginados
    const asistencias = await Asistencia.find(query)
      .sort({ fecha: -1, horaEntrada: -1 })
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
    console.error('Error obteniendo reporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener reporte',
      error: error.message
    });
  }
});

module.exports = router;
