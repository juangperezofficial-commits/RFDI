const mongoose = require('mongoose');

const maestroSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true
  },
  departamento: {
    type: String,
    required: [true, 'El departamento es requerido'],
    trim: true
  },
  especialidad: {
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
    trim: true,
    lowercase: true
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
  timestamps: true
});

// Índice para búsquedas más rápidas
// rfid y matricula ya tienen índices automáticos por unique: true
maestroSchema.index({ nombre: 1 });

module.exports = mongoose.model('Maestro', maestroSchema);