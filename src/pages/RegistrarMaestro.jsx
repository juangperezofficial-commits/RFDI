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
    empleado_id: '',
    nfc_id: ''
  })

  const departamentos = [
    'Sistemas Computacionales',
    'Ingeniería Industrial',
    'Ingeniería Civil',
    'Ciencias Básicas',
    'Administración',
    'Electromecánica'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Datos del maestro:', formData)
    alert('Maestro registrado exitosamente')
  }

  const handleNFCScan = () => {
    const nfcId = 'NFC' + Math.random().toString(36).substr(2, 9).toUpperCase()
    setFormData(prev => ({
      ...prev,
      nfc_id: nfcId
    }))
    alert('Tarjeta NFC leída exitosamente: ' + nfcId)
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Registrar Maestro</h1>
          <p>Registra un nuevo maestro en el sistema</p>
        </div>
        <button type="button" className="nfc-scan-btn" onClick={handleNFCScan}>
          <CreditCard size={20} />
          Leer Tarjeta NFC
        </button>
      </div>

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
              <label htmlFor="empleado_id">ID Empleado</label>
              <div className="input-wrapper">
                <CreditCard size={20} className="input-icon" />
                <input
                  type="text"
                  id="empleado_id"
                  name="empleado_id"
                  value={formData.empleado_id}
                  onChange={handleInputChange}
                  placeholder="Número de empleado"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="nfc_id">ID Tarjeta NFC</label>
              <div className="input-wrapper nfc-input">
                <CreditCard size={20} className="input-icon" />
                <input
                  type="text"
                  id="nfc_id"
                  name="nfc_id"
                  value={formData.nfc_id}
                  onChange={handleInputChange}
                  placeholder="Acerca la tarjeta NFC"
                  readOnly
                />
                <button type="button" className="nfc-scan-small-btn" onClick={handleNFCScan}>
                  Leer
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary">
            <X size={20} />
            Limpiar
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={20} />
            Registrar Maestro
          </button>
        </div>
      </form>
    </div>
  )
}

export default RegistrarMaestro
