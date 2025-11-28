const express = require('express');
const router = express.Router();
const Salon = require('../models/Salon');

// Obtener todos los salones
router.get('/', async (req, res) => {
  try {
    const { search, ubicacion } = req.query;
    let query = {};
    
    // Si hay parámetros de búsqueda, construir la consulta
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { codigo: { $regex: search, $options: 'i' } },
        { ubicacion: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (ubicacion) {
      query.ubicacion = { $regex: ubicacion, $options: 'i' };
    }
    
    const salones = await Salon.find(query).sort({ createdAt: -1 });
    res.json(salones);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener salones', error: error.message });
  }
});

// Obtener un salón por ID
router.get('/:id', async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id);
    if (!salon) {
      return res.status(404).json({ message: 'Salón no encontrado' });
    }
    res.json(salon);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener salón', error: error.message });
  }
});

// Buscar salón por código
router.get('/codigo/:codigo', async (req, res) => {
  try {
    const salon = await Salon.findOne({ codigo: req.params.codigo.toUpperCase() });
    if (!salon) {
      return res.status(404).json({ message: 'Salón no encontrado' });
    }
    res.json(salon);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar salón', error: error.message });
  }
});

// Crear nuevo salón
router.post('/', async (req, res) => {
  try {
    const { codigo, nombre, capacidad, ubicacion, recursos, descripcion } = req.body;
    
    console.log('📥 Datos recibidos:', req.body);
    
    // Validar que no exista un salón con el mismo código
    const existenteCodigo = await Salon.findOne({ codigo: codigo.toUpperCase() });
    if (existenteCodigo) {
      return res.status(400).json({ 
        message: 'El salón ya está registrado',
        detalle: 'Ya existe un salón con ese código'
      });
    }
    
    // Validar que no exista un salón con el mismo nombre en la misma ubicación
    const existenteNombre = await Salon.findOne({ 
      nombre: { $regex: `^${nombre}$`, $options: 'i' },
      ubicacion: { $regex: `^${ubicacion}$`, $options: 'i' }
    });
    if (existenteNombre) {
      return res.status(400).json({ 
        message: 'El salón ya está registrado',
        detalle: `Ya existe un salón con el nombre "${nombre}" en "${ubicacion}"`
      });
    }
    
    const salon = new Salon({ 
      codigo: codigo.toUpperCase(),
      nombre,
      capacidad: parseInt(capacidad),
      ubicacion,
      recursos,
      descripcion
    });
    
    await salon.save();
    console.log('✅ Salón guardado:', salon);
    res.status(201).json(salon);
  } catch (error) {
    console.error('❌ Error al crear salón:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'El salón ya está registrado',
        detalle: 'Código duplicado'
      });
    }
    res.status(400).json({ message: 'Error al crear salón', error: error.message });
  }
});

// Actualizar salón
router.put('/:id', async (req, res) => {
  try {
    const { codigo, nombre, ubicacion } = req.body;
    
    // Si se está actualizando el código, verificar que no exista otro salón con ese código
    if (codigo) {
      const existenteCodigo = await Salon.findOne({ 
        codigo: codigo.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (existenteCodigo) {
        return res.status(400).json({ 
          message: 'Ya existe otro salón con ese código'
        });
      }
    }
    
    // Si se está actualizando nombre/ubicación, verificar duplicados
    if (nombre && ubicacion) {
      const existenteNombre = await Salon.findOne({ 
        nombre: { $regex: `^${nombre}$`, $options: 'i' },
        ubicacion: { $regex: `^${ubicacion}$`, $options: 'i' },
        _id: { $ne: req.params.id }
      });
      if (existenteNombre) {
        return res.status(400).json({ 
          message: `Ya existe otro salón con el nombre "${nombre}" en "${ubicacion}"`
        });
      }
    }
    
    const salon = await Salon.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!salon) {
      return res.status(404).json({ message: 'Salón no encontrado' });
    }
    
    res.json(salon);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar salón', error: error.message });
  }
});

// Eliminar salón
router.delete('/:id', async (req, res) => {
  try {
    const salon = await Salon.findByIdAndDelete(req.params.id);
    if (!salon) {
      return res.status(404).json({ message: 'Salón no encontrado' });
    }
    res.json({ message: 'Salón eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar salón', error: error.message });
  }
});

module.exports = router;
