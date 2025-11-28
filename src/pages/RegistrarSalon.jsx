import React, { useState } from 'react'
import { Building, MapPin, Save, X, Hash, Users, Package } from 'lucide-react'
import './Forms.css'

const RegistrarSalon = () => {
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    capacidad: '',
    ubicacion: '',
    recursos: '',
    descripcion: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    try {
      const respuesta = await fetch('http://localhost:5000/api/salones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })
      
      const data = await respuesta.json()
      
      if (respuesta.ok) {
        setMessage({ type: 'success', text: '✅ Salón registrado exitosamente' })
        setFormData({
          codigo: '',
          nombre: '',
          capacidad: '',
          ubicacion: '',
          recursos: '',
          descripcion: ''
        })
        setTimeout(() => setMessage({ type: '', text: '' }), 5000)
      } else {
        setMessage({ 
          type: 'error', 
          text: `❌ ${data.message}${data.detalle ? ': ' + data.detalle : ''}`
        })
      }
    } catch (error) {
      console.error('Error:', error)
      setMessage({ 
        type: 'error', 
        text: '❌ Error de conexión. Verifica que el backend esté corriendo'
      })
    } finally {
      setLoading(false)
    }
  }

  const limpiarFormulario = () => {
    setFormData({
      codigo: '',
      nombre: '',
      capacidad: '',
      ubicacion: '',
      recursos: '',
      descripcion: ''
    })
    setMessage({ type: '', text: '' })
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Registrar Salón</h1>
          <p>Registra un nuevo salón en el sistema</p>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{
          padding: '16px 24px',
          marginBottom: '24px',
          borderRadius: '12px',
          background: message.type === 'success' ? 'rgba(72, 187, 120, 0.1)' : 'rgba(229, 62, 62, 0.1)',
          border: `2px solid ${message.type === 'success' ? '#48bb78' : '#e53e3e'}`,
          color: message.type === 'success' ? '#22543d' : '#742a2a',
          fontWeight: '500',
          animation: 'slideInRight 0.3s ease'
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-grid">
          <div className="form-section">
            <h3>Información Básica</h3>
            
            <div className="input-group">
              <label htmlFor="codigo">Código del Salón *</label>
              <div className="input-wrapper">
                <Hash size={20} className="input-icon" />
                <input
                  type="text"
                  id="codigo"
                  name="codigo"
                  value={formData.codigo}
                  onChange={handleInputChange}
                  placeholder="Ej: LAB-01, AULA-201"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="nombre">Nombre del Salón *</label>
              <div className="input-wrapper">
                <Building size={20} className="input-icon" />
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  placeholder="Ej: Aula 101, Laboratorio de Sistemas"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="capacidad">Capacidad (personas) *</label>
              <div className="input-wrapper">
                <Users size={20} className="input-icon" />
                <input
                  type="number"
                  id="capacidad"
                  name="capacidad"
                  value={formData.capacidad}
                  onChange={handleInputChange}
                  placeholder="Ej: 30"
                  min="1"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Detalles del Salón</h3>
            
            <div className="input-group">
              <label htmlFor="ubicacion">Ubicación *</label>
              <div className="input-wrapper">
                <MapPin size={20} className="input-icon" />
                <input
                  type="text"
                  id="ubicacion"
                  name="ubicacion"
                  value={formData.ubicacion}
                  onChange={handleInputChange}
                  placeholder="Ej: Edificio A, Piso 2"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="recursos">Recursos Disponibles</label>
              <div className="input-wrapper">
                <Package size={20} className="input-icon" />
                <input
                  type="text"
                  id="recursos"
                  name="recursos"
                  value={formData.recursos}
                  onChange={handleInputChange}
                  placeholder="Ej: Proyector, Computadoras, Pizarrón"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '16px 16px 16px 48px',
                  border: '2px solid rgba(226, 232, 240, 0.8)',
                  borderRadius: '12px',
                  minHeight: '100px',
                  fontSize: '14px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                placeholder="Información adicional sobre el salón..."
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={limpiarFormulario}
            disabled={loading}
          >
            <X size={20} />
            Limpiar
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            <Save size={20} />
            {loading ? 'Registrando...' : 'Registrar Salón'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RegistrarSalon
