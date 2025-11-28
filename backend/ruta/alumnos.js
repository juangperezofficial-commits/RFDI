const express = require('express');
const router = express.Router();
const Alumno = require('../models/Alumno');

// Obtener todos los alumnos
router.get('/', async (req, res) => {
  try {
    const { search, carrera, semestre, page = 1, limit = 25 } = req.query;
    let query = {};
    
    // Si hay parámetros de búsqueda, construir la consulta
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { matricula: { $regex: search, $options: 'i' } },
        { rfid: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (carrera) {
      query.carrera = carrera;
    }
    
    if (semestre) {
      query.semestre = semestre;
    }
    
    // Paginación
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Obtener total de registros
    const total = await Alumno.countDocuments(query);
    
    // Obtener alumnos paginados
    const alumnos = await Alumno.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
    
    res.json({
      alumnos,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener alumnos', error: error.message });
  }
});

// Obtener un alumno por ID
router.get('/:id', async (req, res) => {
  try {
    const alumno = await Alumno.findById(req.params.id);
    if (!alumno) {
      return res.status(404).json({ message: 'Alumno no encontrado' });
    }
    res.json(alumno);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener alumno', error: error.message });
  }
});

// Buscar alumno por RFID
router.get('/rfid/:rfid', async (req, res) => {
  try {
    const alumno = await Alumno.findOne({ rfid: req.params.rfid.toUpperCase() });
    if (!alumno) {
      return res.status(404).json({ message: 'Alumno no encontrado' });
    }
    res.json(alumno);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar alumno', error: error.message });
  }
});

// Buscar alumno por matrícula
router.get('/matricula/:matricula', async (req, res) => {
  try {
    const alumno = await Alumno.findOne({ matricula: req.params.matricula.toUpperCase() });
    if (!alumno) {
      return res.status(404).json({ message: 'Alumno no encontrado' });
    }
    res.json(alumno);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar alumno', error: error.message });
  }
});

// Crear nuevo alumno
router.post('/', async (req, res) => {
  try {
    const { nombre, carrera, semestre, matricula, email, telefono, rfid } = req.body;
    
    console.log('📥 Datos recibidos en el backend:', req.body);
    
    // Validar que no exista un alumno con el mismo RFID
    const existenteRFID = await Alumno.findOne({ rfid: rfid.toUpperCase() });
    if (existenteRFID) {
      return res.status(400).json({ 
        message: 'El alumno ya está registrado',
        detalle: 'Ya existe un alumno con ese código RFID'
      });
    }
    
    // Validar que no exista un alumno con la misma matrícula
    const existenteMatricula = await Alumno.findOne({ matricula: matricula.toUpperCase() });
    if (existenteMatricula) {
      return res.status(400).json({ 
        message: 'El alumno ya está registrado',
        detalle: 'Ya existe un alumno con esa matrícula'
      });
    }
    
    // Validar que no exista un alumno con el mismo nombre completo y carrera
    const existenteNombre = await Alumno.findOne({ 
      nombre: { $regex: `^${nombre}$`, $options: 'i' },
      carrera: carrera
    });
    if (existenteNombre) {
      return res.status(400).json({ 
        message: 'El alumno ya está registrado',
        detalle: `Ya existe un alumno con el nombre "${nombre}" en ${carrera}`
      });
    }
    
    const alumno = new Alumno({ 
      nombre, 
      carrera, 
      semestre,
      matricula: matricula.toUpperCase(), 
      email, 
      telefono, 
      rfid: rfid.toUpperCase()
    });
    await alumno.save();
    console.log('✅ Alumno guardado en BD:', alumno);
    res.status(201).json(alumno);
  } catch (error) {
    console.error('❌ Error al crear alumno:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'El alumno ya está registrado',
        detalle: 'Matrícula o RFID duplicado'
      });
    }
    res.status(400).json({ message: 'Error al crear alumno', error: error.message });
  }
});

// Actualizar alumno
router.put('/:id', async (req, res) => {
  try {
    const { matricula, rfid, nombre, carrera } = req.body;
    
    // Si se está actualizando la matrícula, verificar que no exista otro alumno con esa matrícula
    if (matricula) {
      const existenteMatricula = await Alumno.findOne({ 
        matricula: matricula.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteMatricula) {
        return res.status(400).json({ 
          message: 'Ya existe otro alumno con esa matrícula'
        });
      }
    }
    
    // Si se está actualizando el RFID, verificar que no exista otro alumno con ese RFID
    if (rfid) {
      const existenteRFID = await Alumno.findOne({ 
        rfid: rfid.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteRFID) {
        return res.status(400).json({ 
          message: 'Ya existe otro alumno con ese código RFID'
        });
      }
    }
    
    const alumno = await Alumno.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!alumno) {
      return res.status(404).json({ message: 'Alumno no encontrado' });
    }
    res.json(alumno);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar alumno', error: error.message });
  }
});

// Eliminar alumno
router.delete('/:id', async (req, res) => {
  try {
    const alumno = await Alumno.findByIdAndDelete(req.params.id);
    if (!alumno) {
      return res.status(404).json({ message: 'Alumno no encontrado' });
    }
    res.json({ message: 'Alumno eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar alumno', error: error.message });
  }
});

module.exports = router;
