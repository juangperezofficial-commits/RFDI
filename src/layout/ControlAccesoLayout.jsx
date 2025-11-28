import React from 'react'
import './ControlAccesoLayout.css'

const ControlAccesoLayout = ({ children }) => {
  return (
    <div className="control-acceso-layout">
      {/* Header simple solo para Control de Acceso */}
      <header className="control-acceso-header">
        <div className="header-content">
          <h1 className="header-title">Sistema RFID - Control de Acceso</h1>
          <div className="nfc-indicator">
            <div className="nfc-icon">RFID</div>
            <span>ESP32 Conectado</span>
          </div>
        </div>
      </header>

      {/* Contenido principal sin sidebar */}
      <main className="control-acceso-main">
        {children}
      </main>
    </div>
  )
}

export default ControlAccesoLayout