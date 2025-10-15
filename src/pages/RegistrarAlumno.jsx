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
    nombre: '',        // Nombre del alumno (vacío al inicio)
    apellido: '',      // Apellido del alumno
    email: '',         // Correo electrónico
    telefono: '',      // Número de teléfono
    carrera: '',       // Carrera que estudia
    semestre: '',      // Semestre actual
    matricula: '',     // Número de matrícula
    nfc_id: ''         // ID de la tarjeta NFC
  })

  // Lista de carreras disponibles en la institución
  // Este array se usará para llenar el dropdown de carreras
  const listaCarreras = [
    'Ingeniería en Sistemas Computacionales',
    'Ingeniería Industrial',
    'Ingeniería Civil',
    'Licenciatura en Administración',
    'Ingeniería Electromecánica',
    'Ingeniería en Gestión Empresarial'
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

  // Función que se ejecuta cuando el usuario envía el formulario
  const manejarEnvio = (e) => {
    e.preventDefault()   // Evitamos que la página se recargue
    console.log('Datos del alumno:', datosFormulario)
    // NOTA: Aquí iría la lógica para guardar en la base de datos
    alert('Alumno registrado exitosamente')
  }

  // Función para limpiar todos los campos del formulario
  const limpiarFormulario = () => {
    setDatosFormulario({
      nombre: '',        // Volvemos todos los campos a vacío
      apellido: '',
      email: '',
      telefono: '',
      carrera: '',
      semestre: '',
      matricula: '',
      nfc_id: ''
    })
  }

  // Función para simular la lectura de una tarjeta NFC
  const leerTarjetaNFC = () => {
    // Generamos un ID aleatorio para simular la lectura de NFC
    // En un sistema real, esto vendría del ESP32
    const idNFC = 'NFC' + Math.random().toString(36).substr(2, 9).toUpperCase()
    
    // Actualizamos el campo nfc_id con el ID generado
    setDatosFormulario(previo => ({
      ...previo,
      nfc_id: idNFC
    }))
    
    // Mostramos un mensaje al usuario
    alert('Tarjeta NFC leída exitosamente: ' + idNFC)
  }

  // Esta es la parte que "dibuja" el formulario en la pantalla
  return (
    // Contenedor principal del formulario
    <div className="form-container">
      {/* Encabezado del formulario */}
      <div className="form-header">
        <div>
          <h1>Registrar Alumno</h1>
          <p>Registra un nuevo alumno en el sistema</p>
        </div>
        {/* Sección del lector NFC */}
        <div className="nfc-scanner">
          <button 
            type="button" 
            className="nfc-scan-btn"
            onClick={leerTarjetaNFC}  // Llamamos a nuestra función cuando se hace clic
          >
            <CreditCard size={20} />
            Leer Tarjeta RFID
          </button>
        </div>
      </div>

      <form onSubmit={manejarEnvio} className="form">
        <div className="form-grid">
          {/* Información Personal */}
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
              <div className="input-wrapper nfc-input">
                <CreditCard size={20} className="input-icon" />
                <input
                  type="text"
                  id="nfc_id"
                  name="nfc_id"
                  value={datosFormulario.nfc_id}
                  onChange={manejarCambioInput}
                  placeholder="Acerca la tarjeta RFID"
                  readOnly
                />
                <button 
                  type="button" 
                  className="nfc-scan-small-btn"
                  onClick={leerTarjetaNFC}
                >
                  Leer
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={limpiarFormulario}
          >
            <X size={20} />
            Limpiar
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
          >
            <Save size={20} />
            Registrar Alumno
          </button>
        </div>
      </form>
    </div>
  )
}

// Exportamos el componente para poder usarlo en otros archivos
export default RegistrarAlumno
