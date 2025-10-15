import React from 'react'
import { GraduationCap } from 'lucide-react'
import './Forms.css'

const TablaMaestros = () => {
  return (
    <div className="table-container">
      <div className="table-header">
        <h1>Tabla de Maestros</h1>
        <p>Gestiona todos los maestros registrados en el sistema</p>
      </div>
      <div className="table-wrapper" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        flexDirection: 'column',
        color: '#718096'
      }}>
        <GraduationCap size={64} style={{marginBottom: '16px'}} />
        <h3>No hay maestros registrados</h3>
        <p>Los maestros aparecerán aquí cuando se registren en el sistema</p>
      </div>
    </div>
  )
}

export default TablaMaestros