import React from 'react'
import { BarChart3, Download, FileText } from 'lucide-react'
import './Forms.css'

const ReporteAlumnos = () => {
  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Reporte de Alumnos</h1>
          <p>Reportes de entrada y salida exportables</p>
        </div>
        <div style={{display: 'flex', gap: '12px'}}>
          <button className="btn btn-secondary">
            <FileText size={20} />
            Word
          </button>
          <button className="btn btn-primary">
            <Download size={20} />
            Excel
          </button>
        </div>
      </div>
      <div className="form" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        flexDirection: 'column',
        color: '#718096'
      }}>
        <BarChart3 size={64} style={{marginBottom: '16px'}} />
        <h3>No hay datos para reportar</h3>
        <p>Los reportes se generarán cuando haya registros de acceso</p>
        <div style={{
          marginTop: '24px',
          padding: '20px',
          background: 'rgba(102, 126, 234, 0.1)',
          borderRadius: '12px',
          fontSize: '14px',
          maxWidth: '400px'
        }}>
          <p><strong>Tipos de reportes disponibles:</strong></p>
          <ul style={{textAlign: 'left', margin: '12px 0', lineHeight: '1.6'}}>
            <li>Registros de entrada y salida</li>
            <li>Reportes por fecha y rango</li>
            <li>Estadísticas de asistencia</li>
            <li>Exportación a Word y Excel</li>
            <li>Reportes por alumno y carrera</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ReporteAlumnos