import React from 'react'
import { BarChart3, Download, FileText, GraduationCap } from 'lucide-react'
import './Forms.css'

const ReporteMaestros = () => {
  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Reporte de Maestros</h1>
          <p>Reportes de entrada y salida de maestros</p>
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
        <GraduationCap size={64} style={{marginBottom: '16px'}} />
        <h3>No hay datos de maestros para reportar</h3>
        <p>Los reportes se generarán cuando haya registros de acceso de maestros</p>
        <div style={{
          marginTop: '24px',
          padding: '20px',
          background: 'rgba(118, 75, 162, 0.1)',
          borderRadius: '12px',
          fontSize: '14px',
          maxWidth: '400px'
        }}>
          <p><strong>Reportes de maestros incluyen:</strong></p>
          <ul style={{textAlign: 'left', margin: '12px 0', lineHeight: '1.6'}}>
            <li>Horarios de entrada y salida</li>
            <li>Reportes por departamento</li>
            <li>Asistencia por período</li>
            <li>Estadísticas de puntualidad</li>
            <li>Exportación completa a Office</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ReporteMaestros