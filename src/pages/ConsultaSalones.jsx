import React from 'react'
import { Building } from 'lucide-react'
import './Forms.css'

const ConsultaSalones = () => {
  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Consulta de Salones</h1>
          <p>Busca y consulta información de los salones</p>
        </div>
      </div>
      <div className="form" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        flexDirection: 'column',
        color: '#718096'
      }}>
        <Building size={64} style={{marginBottom: '16px'}} />
        <h3>No hay salones registrados</h3>
        <p>Los salones aparecerán aquí cuando se registren en el sistema</p>
      </div>
    </div>
  )
}

export default ConsultaSalones