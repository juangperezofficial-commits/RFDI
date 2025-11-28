// Importamos React y useState (para manejar el estado de nuestros datos)
import React, { useState } from 'react'
// Importamos los iconos que usaremos en el formulario
import { User, Mail, Phone, BookOpen, CreditCard, Save, X } from 'lucide-react'
// Importamos nuestros estilos para formularios
import './Forms.css'

// Componente para registrar un nuevo alumno
const RegistrarAlumno = () => {
  // useState: Hook que nos permite guardar y cambiar datos en nuestro componente
  // Creamos un "estado" llamado datosFormulario que contiene toda la información del alumno
  const [datosFormulario, setDatosFormulario] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    carrera: '',
    semestre: '',
    matricula: '',
    nfc_id: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [leyendoRFID, setLeyendoRFID] = useState(false)

  const listaCarreras = [
    'Ingeniería Industrial',
    'Sistemas Computacionales'
  ]

  // Lista de semestres disponibles (del 1° al 9°)
  const listaSemestres = ['1°', '2°', '3°', '4°', '5°', '6°', '7°', '8°', '9°']

  // Función que se ejecuta cada vez que el usuario escribe en un campo del formulario
  const manejarCambioInput = (e) => {
    // Obtenemos el nombre del campo y su valor
    const { name, value } = e.target
    // Actualizamos nuestro estado con el nuevo valor
    setDatosFormulario(previo => ({
      ...previo,           // Mantenemos todos los datos anteriores
      [name]: value        // Solo cambiamos el campo que se modificó
    }))
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    try {
      const alumnoData = {
        nombre: `${datosFormulario.nombre} ${datosFormulario.apellido}`,
        carrera: datosFormulario.carrera,
        semestre: datosFormulario.semestre,
        matricula: datosFormulario.matricula,
        email: datosFormulario.email,
        telefono: datosFormulario.telefono,
        rfid: datosFormulario.nfc_id
      }
      
      console.log('📤 Datos enviados:', alumnoData)
      
      const respuesta = await fetch('http://localhost:5000/api/alumnos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alumnoData)
      })
      
      const data = await respuesta.json()
      
      if (respuesta.ok) {
        setMessage({ type: 'success', text: '✅ Alumno registrado exitosamente' })
        console.log('Alumno guardado:', data)
        limpiarFormulario()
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
    setDatosFormulario({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      carrera: '',
      semestre: '',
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
        setDatosFormulario(previo => ({
          ...previo,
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
          <h1>Registrar Alumno</h1>
          <p>Registra un nuevo alumno en el sistema</p>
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

      <form onSubmit={manejarEnvio} className="form">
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
                  value={datosFormulario.nombre}
                  onChange={manejarCambioInput}
                  placeholder="Nombre del alumno"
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
                  value={datosFormulario.apellido}
                  onChange={manejarCambioInput}
                  placeholder="Apellido del alumno"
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
                  value={datosFormulario.email}
                  onChange={manejarCambioInput}
                  placeholder="correo@ejemplo.com"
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
                  value={datosFormulario.telefono}
                  onChange={manejarCambioInput}
                  placeholder="123-456-7890"
                  required
                />
              </div>
            </div>
          </div>

          {/* Información Académica */}
          <div className="form-section">
            <h3>Información Académica</h3>
            
            <div className="input-group">
              <label htmlFor="carrera">Carrera</label>
              <div className="input-wrapper">
                <BookOpen size={20} className="input-icon" />
                <select
                  id="carrera"
                  name="carrera"
                  value={datosFormulario.carrera}
                  onChange={manejarCambioInput}
                  required
                >
                  <option value="">Selecciona una carrera</option>
                  {listaCarreras.map((carrera, index) => (
                    <option key={index} value={carrera}>{carrera}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="semestre">Semestre</label>
              <div className="input-wrapper">
                <BookOpen size={20} className="input-icon" />
                <select
                  id="semestre"
                  name="semestre"
                  value={datosFormulario.semestre}
                  onChange={manejarCambioInput}
                  required
                >
                  <option value="">Selecciona semestre</option>
                  {listaSemestres.map((semestre, index) => (
                    <option key={index} value={semestre}>{semestre}</option>
                  ))}
                </select>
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
                  value={datosFormulario.matricula}
                  onChange={manejarCambioInput}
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
                    value={datosFormulario.nfc_id}
                    onChange={manejarCambioInput}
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
            {loading ? 'Registrando...' : 'Registrar Alumno'}
          </button>
        </div>
      </form>
    </div>
  )
}

// Exportamos el componente para poder usarlo en otros archivos
export default RegistrarAlumno
