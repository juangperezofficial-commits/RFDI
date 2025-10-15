import React, { useState } from 'react'
import { Building, MapPin, Save, X } from 'lucide-react'
import './Forms.css'

// Componente para registrar un nuevo salón en el sistema
const RegistrarSalon = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    capacidad: '',
    ubicacion: ''
  })

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Registrar Salón</h1>
          <p>Registra un nuevo salón en el sistema</p>
        </div>
      </div>

      <div className="form">
        <div className="form-section">
          <h3>Información del Salón</h3>
          
          <div className="input-group">
            <label>Nombre del Salón</label>
            <div className="input-wrapper">
              <Building size={20} className="input-icon" />
              <input
                type="text"
                placeholder="Ej: Aula 101, Laboratorio de Sistemas..."
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Ubicación</label>
            <div className="input-wrapper">
              <MapPin size={20} className="input-icon" />
              <input
                type="text"
                placeholder="Edificio, piso, número..."
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Descripción</label>
            <textarea
              style={{
                width: '100%',
                padding: '16px',
                border: '2px solid rgba(226, 232, 240, 0.8)',
                borderRadius: '12px',
                minHeight: '100px',
                fontSize: '14px',
                resize: 'vertical'
              }}
              placeholder="Describe el salón, equipo disponible, etc."
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary">
            <X size={20} />
            Limpiar
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={20} />
            Registrar Salón
          </button>
        </div>
      </div>
    </div>
  )
}

export default RegistrarSalon
