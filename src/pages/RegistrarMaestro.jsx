import React, { useState } from 'react'
import { User, Mail, Phone, BookOpen, CreditCard, Save, X } from 'lucide-react'
import './Forms.css'

// Componente para registrar un nuevo maestro en el sistema
const RegistrarMaestro = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    departamento: '',
    especialidad: '',
    matricula: '',
    nfc_id: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [leyendoRFID, setLeyendoRFID] = useState(false)

  const departamentos = [
    'Sistemas Computacionales',
    'Ingeniería Industrial',
    'Gestión Empresarial'
  ]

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
      const maestroData = {
        nombre: `${formData.nombre} ${formData.apellido}`,
        departamento: formData.departamento,
        especialidad: formData.especialidad,
        matricula: formData.matricula,
        email: formData.email,
        telefono: formData.telefono,
        rfid: formData.nfc_id
      }
      
      console.log('📤 Datos enviados:', maestroData)
      
      const respuesta = await fetch('http://localhost:5000/api/maestros', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(maestroData)
      })
      
      const data = await respuesta.json()
      
      if (respuesta.ok) {
        setMessage({ type: 'success', text: '✅ Maestro registrado exitosamente' })
        console.log('Maestro guardado:', data)
        setFormData({
          nombre: '',
          apellido: '',
          email: '',
          telefono: '',
          departamento: '',
          especialidad: '',
          matricula: '',
          nfc_id: ''
        })
        setTimeout(() => setMessage({ type: '', text: '' }), 10000)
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
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      departamento: '',
      especialidad: '',
      matricula: '',
      nfc_id: ''
    })
    // No limpiar el mensaje aquí para que se vea el mensaje de éxito
  }

  const leerTarjetaRFID = async () => {
    setLeyendoRFID(true)
    setMessage({ type: 'info', text: '🔍 Acerca la tarjeta al lector RFID...' })
    
    try {
      const respuesta = await fetch('http://localhost:5000/api/esp32/wait-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeout: 30000 })
      })
      
      const data = await respuesta.json()
      
      if (data.success && data.rfid) {
        // Si el backend ya encontró un usuario, significa que está registrado
        if (data.usuario) {
          const tipoUsuario = data.usuario.tipo === 'alumno' ? 'alumno' : 'maestro'
          setMessage({ 
            type: 'error', 
            text: `⚠️ Esta tarjeta ya está registrada para el ${tipoUsuario}: ${data.usuario.nombre}` 
          })
          setLeyendoRFID(false)
          return
        }
        
        // Si no tiene usuario, es una tarjeta nueva, autocompletar el campo RFID
        setFormData(prev => ({
          ...prev,
          nfc_id: data.rfid
        }))
        setMessage({ type: 'success', text: '✅ Tarjeta RFID detectada correctamente' })
        setTimeout(() => setMessage({ type: '', text: '' }), 3000)
      } else {
        setMessage({ type: 'error', text: data.message || '❌ No se detectó ninguna tarjeta' })
      }
    } catch (error) {
      console.error('Error:', error)
      setMessage({ type: 'error', text: '❌ Error al leer tarjeta RFID' })
    } finally {
      setLeyendoRFID(false)
    }
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Registrar Maestro</h1>
          <p>Registra un nuevo maestro en el sistema</p>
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
            <h3>Información Personal</h3>
            
            <div className="input-group">
              <label htmlFor="nombre">Nombre</label>
              <div className="input-wrapper">
                <User size={20} className="input-icon" />
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  placeholder="Nombre del maestro"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="apellido">Apellido</label>
              <div className="input-wrapper">
                <User size={20} className="input-icon" />
                <input
                  type="text"
                  id="apellido"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleInputChange}
                  placeholder="Apellido del maestro"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="email">Correo Electrónico</label>
              <div className="input-wrapper">
                <Mail size={20} className="input-icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="correo@correo.com"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="telefono">Teléfono</label>
              <div className="input-wrapper">
                <Phone size={20} className="input-icon" />
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleInputChange}
                  placeholder="123-456-7890"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Información Académica</h3>
            
            <div className="input-group">
              <label htmlFor="departamento">Departamento</label>
              <div className="input-wrapper">
                <BookOpen size={20} className="input-icon" />
                <select
                  id="departamento"
                  name="departamento"
                  value={formData.departamento}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Selecciona un departamento</option>
                  {departamentos.map((depto, index) => (
                    <option key={index} value={depto}>{depto}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="especialidad">Especialidad</label>
              <div className="input-wrapper">
                <BookOpen size={20} className="input-icon" />
                <input
                  type="text"
                  id="especialidad"
                  name="especialidad"
                  value={formData.especialidad}
                  onChange={handleInputChange}
                  placeholder="Ej: Matemáticas, Programación"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="matricula">Matrícula</label>
              <div className="input-wrapper">
                <CreditCard size={20} className="input-icon" />
                <input
                  type="text"
                  id="matricula"
                  name="matricula"
                  value={formData.matricula}
                  onChange={handleInputChange}
                  placeholder="Número de matrícula"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="nfc_id">ID Tarjeta RFID</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div className="input-wrapper" style={{ flex: 1 }}>
                  <CreditCard size={20} className="input-icon" />
                  <input
                    type="text"
                    id="nfc_id"
                    name="nfc_id"
                    value={formData.nfc_id}
                    onChange={handleInputChange}
                    placeholder="Pega aquí el UID de la tarjeta"
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={leerTarjetaRFID}
                  disabled={leyendoRFID || loading}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: leyendoRFID ? '#cbd5e0' : '#3b82f6',
                    color: 'white',
                    cursor: leyendoRFID ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s',
                    minWidth: '150px'
                  }}
                >
                  {leyendoRFID ? '⏳ Esperando...' : '🏷️ Leer RFID'}
                </button>
              </div>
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
            {loading ? 'Registrando...' : 'Registrar Maestro'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RegistrarMaestro
