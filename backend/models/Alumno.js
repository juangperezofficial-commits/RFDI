const mongoose = require('mongoose');

const alumnoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true
  },
  carrera: {
    type: String,
    required: [true, 'La carrera es requerida'],
    trim: true
  },
  semestre: {
    type: String,
    trim: true
  },
  matricula: {
    type: String,
    required: [true, 'La matrícula es requerida'],
    unique: true,
    trim: true,
    uppercase: true
  },
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Por favor ingrese un email válido']
  },
  telefono: {
    type: String,
    trim: true
  },
  rfid: {
    type: String,
    required: [true, 'El código RFID es requerido'],
    unique: true,
    trim: true,
    uppercase: true
  },
  activo: {
    type: Boolean,
    default: true
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Agrega createdAt y updatedAt automáticamente
});

// Índice para búsquedas más rápidas
// rfid y matricula ya tienen índices automáticos por unique: true
alumnoSchema.index({ nombre: 1 });

module.exports = mongoose.model('Alumno', alumnoSchema);