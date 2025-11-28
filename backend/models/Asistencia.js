const mongoose = require('mongoose');

const asistenciaSchema = new mongoose.Schema({
  rfid: {
    type: String,
    required: true,
    index: true
  },
  nombre: {
    type: String,
    required: true
  },
  matricula: {
    type: String,
    required: true,
    index: true
  },
  tipo: {
    type: String,
    enum: ['alumno', 'maestro'],
    required: true
  },
  carrera: {
    type: String
  },
  departamento: {
    type: String
  },
  salonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Salon',
    required: true
  },
  salonNombre: {
    type: String,
    required: true
  },
  horaEntrada: {
    type: Date,
    default: Date.now,
    required: true
  },
  horaSalida: {
    type: Date,
    default: null
  },
  fecha: {
    type: String, // Formato: YYYY-MM-DD para búsquedas fáciles
    required: true,
    index: true
  },
  duracion: {
    type: Number, // En minutos
    default: null
  }
}, {
  timestamps: true
});

// Índice compuesto para búsquedas eficientes
asistenciaSchema.index({ fecha: 1, tipo: 1, salonId: 1 });
asistenciaSchema.index({ rfid: 1, fecha: 1 });

// Método para registrar salida
asistenciaSchema.methods.registrarSalida = function() {
  this.horaSalida = new Date();
  const diffMs = this.horaSalida - this.horaEntrada;
  this.duracion = Math.round(diffMs / 60000); // Convertir a minutos
  return this.save();
};

module.exports = mongoose.model('Asistencia', asistenciaSchema);
