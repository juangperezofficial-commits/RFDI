import React from 'react'
import { GraduationCap, CreditCard, Clock } from 'lucide-react'
import './Forms.css'

// Componente para control de acceso de maestros mediante tarjetas NFC
const AccesoMaestros = () => {
  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Control de Acceso - Maestros</h1>
          <p>Control de acceso para maestros mediante RFID</p>
        </div>
        <div className="nfc-indicator">
          <div className="nfc-icon">RFID</div>
          <span>Listo</span>
        </div>
      </div>
      
      <div className="form" style={{
        textAlign: 'center',
        padding: '60px 20px'
      }}>
        <div style={{
          width: '200px',
          height: '200px',
          border: '3px dashed #764ba2',
          borderRadius: '20px',
          margin: '0 auto 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '12px',
          background: 'rgba(118, 75, 162, 0.1)'
        }}>
          <GraduationCap size={48} color="#764ba2" />
          <p style={{color: '#764ba2', fontWeight: '600'}}>Sistema NFC para Maestros</p>
        </div>
        
        <div style={{
          marginTop: '40px',
          padding: '24px',
          background: 'rgba(118, 75, 162, 0.1)',
          borderRadius: '16px',
          color: '#4a5568'
        }}>
          <Clock size={32} style={{marginBottom: '12px'}} />
          <h3>No hay maestros registrados</h3>
          <p>Registra maestros para habilitar el control de acceso</p>
          <p style={{fontSize: '12px', marginTop: '16px'}}>• Sistema listo para ESP32<br />• Compatible con tarjetas NFC</p>
        </div>
      </div>
    </div>
  )
}

export default AccesoMaestros
