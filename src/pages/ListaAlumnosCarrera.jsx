import React from 'react'
import { FileText, Users } from 'lucide-react'
import './Forms.css'

const ListaAlumnosCarrera = () => {
  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Lista de Alumnos por Carrera</h1>
          <p>Consulta alumnos organizados por carrera</p>
        </div>
        <button className="btn btn-primary">
          <FileText size={20} />
          Exportar Lista
        </button>
      </div>
      <div className="form" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        flexDirection: 'column',
        color: '#718096'
      }}>
        <Users size={64} style={{marginBottom: '16px'}} />
        <h3>No hay alumnos para listar</h3>
        <p>Las listas por carrera aparecerán cuando haya alumnos registrados</p>
        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: 'rgba(102, 126, 234, 0.1)',
          borderRadius: '12px',
          fontSize: '14px'
        }}>
          <p><strong>Funcionalidades disponibles:</strong></p>
          <ul style={{textAlign: 'left', margin: '8px 0'}}>
            <li>Agrupación por carrera</li>
            <li>Exportación a Word y Excel</li>
            <li>Filtros avanzados</li>
            <li>Estadísticas por programa</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ListaAlumnosCarrera