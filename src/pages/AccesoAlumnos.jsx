import React, { useState } from 'react'
import { CreditCard, Clock, LogIn, LogOut, User } from 'lucide-react'
import './Forms.css'

// Componente para control de acceso de alumnos mediante tarjetas NFC
const AccesoAlumnos = () => {
  const [nfcReading, setNfcReading] = useState(false)
  const [lastScan, setLastScan] = useState(null)

  const handleNFCScan = () => {
    setNfcReading(true)
    setTimeout(() => {
      // Simular error o falta de datos
      setNfcReading(false)
      alert('Sistema listo para recibir datos del ESP32\nNo hay alumnos registrados para procesar la tarjeta NFC')
    }, 2000)
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Control de Acceso - Alumnos</h1>
          <p>Control de acceso mediante tarjetas RFID</p>
        </div>
        <div className="nfc-indicator" style={{background: nfcReading ? '#f6ad55' : '#48bb78'}}>
          <div className="nfc-icon">RFID</div>
          <span>{nfcReading ? 'Leyendo...' : 'Listo'}</span>
        </div>
      </div>

      <div className="form">
        <div style={{textAlign: 'center', padding: '40px 0'}}>
          <div style={{
            width: '200px',
            height: '200px',
            border: '3px dashed #667eea',
            borderRadius: '20px',
            margin: '0 auto 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '12px',
            background: 'rgba(102, 126, 234, 0.1)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onClick={handleNFCScan}
          >
            <CreditCard size={48} color="#667eea" />
            <p style={{color: '#667eea', fontWeight: '600'}}>
              {nfcReading ? 'Leyendo RFID...' : 'Toca para simular RFID'}
            </p>
          </div>

          <button 
            className="btn btn-primary"
            onClick={handleNFCScan}
            disabled={nfcReading}
            style={{fontSize: '18px', padding: '16px 32px'}}
          >
            <CreditCard size={24} />
            {nfcReading ? 'Leyendo Tarjeta...' : 'Leer Tarjeta RFID'}
          </button>
        </div>

        <div style={{
          marginTop: '32px',
          padding: '24px',
          background: 'rgba(102, 126, 234, 0.1)',
          borderRadius: '16px',
          border: '1px solid rgba(102, 126, 234, 0.3)',
          textAlign: 'center'
        }}>
          <h3 style={{color: '#4a5568', marginBottom: '16px'}}>Estado del Sistema</h3>
          <div style={{color: '#718096'}}>
            <Clock size={32} style={{marginBottom: '12px'}} />
            <p>No hay accesos registrados</p>
            <p style={{fontSize: '14px'}}>El sistema está listo para recibir datos del ESP32</p>
            <p style={{fontSize: '12px', marginTop: '16px'}}>• Registra alumnos primero<br />• Conecta el hardware ESP32<br />• Las tarjetas NFC se procesarán automáticamente</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccesoAlumnos
