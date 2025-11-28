const express = require('express');
const router = express.Router();
const Maestro = require('../models/Maestro');

// Obtener todos los maestros
router.get('/', async (req, res) => {
  try {
    const { search, departamento, page = 1, limit = 25 } = req.query;
    let query = {};
    
    // Si hay parámetros de búsqueda, construir la consulta
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { matricula: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rfid: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (departamento) {
      query.departamento = departamento;
    }
    
    // Paginación
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Obtener total de registros
    const total = await Maestro.countDocuments(query);
    
    // Obtener maestros paginados
    const maestros = await Maestro.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
    
    res.json({
      maestros,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener maestros', error: error.message });
  }
});

// Obtener un maestro por ID
router.get('/:id', async (req, res) => {
  try {
    const maestro = await Maestro.findById(req.params.id);
    if (!maestro) {
      return res.status(404).json({ message: 'Maestro no encontrado' });
    }
    res.json(maestro);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener maestro', error: error.message });
  }
});

// Buscar maestro por RFID
router.get('/rfid/:rfid', async (req, res) => {
  try {
    const maestro = await Maestro.findOne({ rfid: req.params.rfid.toUpperCase() });
    if (!maestro) {
      return res.status(404).json({ message: 'Maestro no encontrado' });
    }
    res.json(maestro);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar maestro', error: error.message });
  }
});

// Buscar maestro por matrícula
router.get('/matricula/:matricula', async (req, res) => {
  try {
    const maestro = await Maestro.findOne({ matricula: req.params.matricula.toUpperCase() });
    if (!maestro) {
      return res.status(404).json({ message: 'Maestro no encontrado' });
    }
    res.json(maestro);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar maestro', error: error.message });
  }
});

// Crear nuevo maestro
router.post('/', async (req, res) => {
  try {
    const { nombre, departamento, especialidad, matricula, email, telefono, rfid } = req.body;
    
    console.log('📥 Datos recibidos:', req.body);
    
    // Validar que no exista un maestro con el mismo RFID
    const existenteRFID = await Maestro.findOne({ rfid: rfid.toUpperCase() });
    if (existenteRFID) {
      return res.status(400).json({ 
        message: 'El maestro ya está registrado',
        detalle: 'Ya existe un maestro con ese código RFID'
      });
    }
    
    // Validar que no exista un maestro con la misma matrícula
    const existenteMatricula = await Maestro.findOne({ matricula: matricula.toUpperCase() });
    if (existenteMatricula) {
      return res.status(400).json({ 
        message: 'El maestro ya está registrado',
        detalle: 'Ya existe un maestro con esa matrícula'
      });
    }
    
    // Validar que no exista un maestro con el mismo email
    if (email) {
      const existenteEmail = await Maestro.findOne({ email: email.toLowerCase() });
      if (existenteEmail) {
        return res.status(400).json({ 
          message: 'El maestro ya está registrado',
          detalle: 'Ya existe un maestro con ese email'
        });
      }
    }
    
    // Validar que no exista un maestro con el mismo nombre y departamento
    const existenteNombre = await Maestro.findOne({ 
      nombre: { $regex: `^${nombre}$`, $options: 'i' },
      departamento: departamento
    });
    if (existenteNombre) {
      return res.status(400).json({ 
        message: 'El maestro ya está registrado',
        detalle: `Ya existe un maestro con el nombre "${nombre}" en ${departamento}`
      });
    }
    
    const maestro = new Maestro({ 
      nombre, 
      departamento, 
      especialidad, 
      matricula: matricula.toUpperCase(), 
      email, 
      telefono, 
      rfid: rfid.toUpperCase() 
    });
    await maestro.save();
    console.log('✅ Maestro guardado:', maestro);
    res.status(201).json(maestro);
  } catch (error) {
    console.error('❌ Error al crear maestro:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'El maestro ya está registrado',
        detalle: 'Matrícula o RFID duplicado'
      });
    }
    res.status(400).json({ message: 'Error al crear maestro', error: error.message });
  }
});

// Actualizar maestro
router.put('/:id', async (req, res) => {
  try {
    const { matricula, rfid, email } = req.body;
    
    // Si se está actualizando la matrícula, verificar que no exista otro maestro con esa matrícula
    if (matricula) {
      const existenteMatricula = await Maestro.findOne({ 
        matricula: matricula.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteMatricula) {
        return res.status(400).json({ 
          message: 'Ya existe otro maestro con esa matrícula'
        });
      }
    }
    
    // Si se está actualizando el RFID, verificar que no exista otro maestro con ese RFID
    if (rfid) {
      const existenteRFID = await Maestro.findOne({ 
        rfid: rfid.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteRFID) {
        return res.status(400).json({ 
          message: 'Ya existe otro maestro con ese código RFID'
        });
      }
    }
    
    // Si se está actualizando el email, verificar que no exista otro maestro con ese email
    if (email) {
      const existenteEmail = await Maestro.findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteEmail) {
        return res.status(400).json({ 
          message: 'Ya existe otro maestro con ese email'
        });
      }
    }
    
    const maestro = await Maestro.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!maestro) {
      return res.status(404).json({ message: 'Maestro no encontrado' });
    }
    res.json(maestro);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar maestro', error: error.message });
  }
});

// Eliminar maestro
router.delete('/:id', async (req, res) => {
  try {
    const maestro = await Maestro.findByIdAndDelete(req.params.id);
    if (!maestro) {
      return res.status(404).json({ message: 'Maestro no encontrado' });
    }
    res.json({ message: 'Maestro eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar maestro', error: error.message });
  }
});

module.exports = router;
