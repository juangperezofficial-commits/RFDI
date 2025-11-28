const mongoose = require('mongoose');

const registroSchema = new mongoose.Schema({
  rfid: {
    type: String,
    required: [true, 'El código RFID es requerido'],
    trim: true,
    uppercase: true
  },
  tipo: {
    type: String,
    enum: ['alumno', 'maestro'],
    required: [true, 'El tipo de usuario es requerido']
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido']
  },
  matricula: {
    type: String,
    trim: true,
    uppercase: true
  },
  carrera: {
    type: String,
    trim: true
  },
  departamento: {
    type: String,
    trim: true
  },
  salon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Salon'
  },
  salonNombre: {
    type: String,
    trim: true
  },
  accion: {
    type: String,
    enum: ['entrada', 'salida'],
    required: [true, 'La acción es requerida']
  },
  fecha: {
    type: Date,
    default: Date.now
  },
  horaEntrada: {
    type: Date
  },
  horaSalida: {
    type: Date
  },
  ubicacion: {
    type: String,
    default: 'Sala Principal'
  }
}, {
  timestamps: true
});

// Índices para búsquedas más rápidas
registroSchema.index({ rfid: 1 });
registroSchema.index({ fecha: -1 });
registroSchema.index({ tipo: 1 });
registroSchema.index({ salon: 1, fecha: -1 });
registroSchema.index({ matricula: 1, fecha: -1 });

module.exports = mongoose.model('Registro', registroSchema);
