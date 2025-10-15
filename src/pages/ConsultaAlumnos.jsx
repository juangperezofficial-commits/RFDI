import React, { useState } from 'react'
import { Search, Filter, Download, User } from 'lucide-react'
import './Forms.css'

const ConsultaAlumnos = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    carrera: '',
    semestre: '',
    estado: ''
  })

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Consulta de Alumnos</h1>
          <p>Busca y consulta información detallada de los alumnos</p>
        </div>
        <button className="btn btn-primary">
          <Download size={20} />
          Exportar Resultados
        </button>
      </div>

      <div className="form">
        <div className="form-section">
          <h3>Filtros de Búsqueda</h3>
          
          <div className="search-box">
            <Search size={20} className="input-icon" />
            <input
              type="text"
              placeholder="Buscar por nombre, apellido, matrícula o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label>Carrera</label>
              <select 
                className="filter-select"
                value={filters.carrera}
                onChange={(e) => setFilters({...filters, carrera: e.target.value})}
              >
                <option value="">Todas las carreras</option>
                <option value="sistemas">Ing. Sistemas</option>
                <option value="industrial">Ing. Industrial</option>
              </select>
            </div>

            <div className="input-group">
              <label>Semestre</label>
              <select 
                className="filter-select"
                value={filters.semestre}
                onChange={(e) => setFilters({...filters, semestre: e.target.value})}
              >
                <option value="">Todos los semestres</option>
                <option value="1">1° Semestre</option>
                <option value="2">2° Semestre</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Mensaje sin datos */}
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#718096',
          marginTop: '32px',
          background: 'rgba(248, 250, 252, 0.5)',
          borderRadius: '12px'
        }}>
          <User size={48} style={{marginBottom: '16px'}} />
          <p>No hay alumnos para consultar</p>
          <p style={{fontSize: '14px'}}>Registra alumnos para comenzar a usar las consultas</p>
        </div>
      </div>
    </div>
  )
}

export default ConsultaAlumnos