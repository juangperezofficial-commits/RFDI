const mongoose = require('mongoose');

const salonSchema = new mongoose.Schema({
  codigo: {
    type: String,
    required: [true, 'El código del salón es requerido'],
    unique: true,
    trim: true,
    uppercase: true
  },
  nombre: {
    type: String,
    required: [true, 'El nombre del salón es requerido'],
    trim: true
  },
  capacidad: {
    type: Number,
    required: [true, 'La capacidad es requerida'],
    min: [1, 'La capacidad debe ser al menos 1']
  },
  ubicacion: {
    type: String,
    required: [true, 'La ubicación es requerida'],
    trim: true
  },
  recursos: {
    type: String,
    trim: true,
    default: ''
  },
  descripcion: {
    type: String,
    trim: true,
    default: ''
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

// Índices para búsquedas más rápidas
// codigo ya tiene índice automático por unique: true
salonSchema.index({ nombre: 1 });
salonSchema.index({ ubicacion: 1 });

module.exports = mongoose.model('Salon', salonSchema);
