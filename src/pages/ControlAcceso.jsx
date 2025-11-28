import React, { useState, useEffect } from 'react'
import { CreditCard, Clock, LogIn, LogOut, User, GraduationCap, Search, Filter } from 'lucide-react'
import './Forms.css'

// Componente unificado para control de acceso de maestros y alumnos
const ControlAcceso = () => {
  const [nfcReading, setNfcReading] = useState(false)
  const [filtroTipo, setFiltroTipo] = useState('todos') // 'todos', 'alumno', 'maestro'
  const [busqueda, setBusqueda] = useState('')
  
  // Estado de registros de acceso - inicia vacío
  const [registrosAcceso, setRegistrosAcceso] = useState([])

  const handleNFCScan = () => {
    setNfcReading(true)
    setTimeout(() => {
      setNfcReading(false)
      // En un entorno real, aquí se conectaría con el ESP32
      // Por ahora mostrar mensaje que no hay tarjeta detectada
      alert('No se detectó ninguna tarjeta RFID. Acerque una tarjeta al lector.')
    }, 2000)
  }

  // Filtrar registros
  const registrosFiltrados = registrosAcceso.filter(registro => {
    const coincideTipo = filtroTipo === 'todos' || registro.tipo === filtroTipo
    const coincideBusqueda = registro.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                           registro.rfid.toLowerCase().includes(busqueda.toLowerCase())
    return coincideTipo && coincideBusqueda
  })

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Control de Acceso Unificado</h1>
          <p>Control de acceso para maestros y alumnos mediante RFID</p>
        </div>
        <div className="nfc-indicator" style={{background: nfcReading ? '#f6ad55' : '#48bb78'}}>
          <div className="nfc-icon">RFID</div>
          <span>{nfcReading ? 'Leyendo...' : 'Listo'}</span>
        </div>
      </div>

      <div className="form">
        {/* Sección de lectura RFID */}
        <div style={{textAlign: 'center', padding: '30px 0', borderBottom: '1px solid #e2e8f0'}}>
          <div style={{
            width: '180px',
            height: '180px',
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
            <CreditCard size={40} color="#667eea" />
            <p style={{color: '#667eea', fontWeight: '600', fontSize: '14px'}}>
              {nfcReading ? 'Leyendo RFID...' : 'Toca para leer RFID'}
            </p>
          </div>

          <button 
            className="btn btn-primary"
            onClick={handleNFCScan}
            disabled={nfcReading}
            style={{fontSize: '16px', padding: '12px 24px'}}
          >
            <CreditCard size={20} />
            {nfcReading ? 'Leyendo Tarjeta...' : 'Leer Tarjeta RFID'}
          </button>
        </div>

        {/* Sección de filtros y búsqueda */}
        <div style={{
          padding: '20px 0',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
            <Filter size={20} />
            <select 
              value={filtroTipo} 
              onChange={(e) => setFiltroTipo(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '14px'
              }}
            >
              <option value="todos">Todos</option>
              <option value="alumno">Alumnos</option>
              <option value="maestro">Maestros</option>
            </select>
          </div>
          
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', flex: 1}}>
            <Search size={20} />
            <input
              type="text"
              placeholder="Buscar por nombre o RFID..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '14px',
                flex: 1,
                minWidth: '200px'
              }}
            />
          </div>
        </div>

        {/* Tabla de registros */}
        <div style={{padding: '20px 0'}}>
          <h3 style={{marginBottom: '16px', color: '#374151'}}>
            Registros de Acceso ({registrosFiltrados.length})
          </h3>
          
          {registrosFiltrados.length > 0 ? (
            <div style={{overflowX: 'auto'}}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                backgroundColor: 'white',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                <thead style={{backgroundColor: '#f8fafc'}}>
                  <tr>
                    <th style={estiloTh}>Tipo</th>
                    <th style={estiloTh}>Nombre</th>
                    <th style={estiloTh}>RFID</th>
                    <th style={estiloTh}>Fecha</th>
                    <th style={estiloTh}>Hora</th>
                    <th style={estiloTh}>Acción</th>
                    <th style={estiloTh}>Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {registrosFiltrados.map((registro, index) => (
                    <tr key={registro.id} style={{
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb'
                    }}>
                      <td style={estiloTd}>
                        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                          {registro.tipo === 'alumno' ? 
                            <User size={16} color="#3b82f6" /> : 
                            <GraduationCap size={16} color="#8b5cf6" />
                          }
                          <span style={{
                            color: registro.tipo === 'alumno' ? '#3b82f6' : '#8b5cf6',
                            fontWeight: '500',
                            textTransform: 'capitalize'
                          }}>
                            {registro.tipo}
                          </span>
                        </div>
                      </td>
                      <td style={estiloTd}>{registro.nombre}</td>
                      <td style={estiloTd}>
                        <code style={{
                          backgroundColor: '#f1f5f9',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '12px'
                        }}>
                          {registro.rfid}
                        </code>
                      </td>
                      <td style={estiloTd}>{registro.fecha}</td>
                      <td style={estiloTd}>{registro.hora}</td>
                      <td style={estiloTd}>
                        <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                          {registro.accion === 'entrada' ? 
                            <LogIn size={14} color="#10b981" /> : 
                            <LogOut size={14} color="#ef4444" />
                          }
                          <span style={{
                            color: registro.accion === 'entrada' ? '#10b981' : '#ef4444',
                            fontWeight: '500',
                            textTransform: 'capitalize'
                          }}>
                            {registro.accion}
                          </span>
                        </div>
                      </td>
                      <td style={estiloTd}>
                        <span style={{fontSize: '12px', color: '#6b7280'}}>
                          {registro.tipo === 'alumno' ? registro.carrera : registro.departamento}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280'
            }}>
              <Clock size={48} style={{marginBottom: '16px', opacity: 0.5}} />
              <h3>No hay registros</h3>
              <p>No se encontraron registros con los filtros aplicados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Estilos para la tabla
const estiloTh = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: '12px',
  fontWeight: '600',
  color: '#374151',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
}

const estiloTd = {
  padding: '12px 16px',
  fontSize: '14px',
  color: '#374151',
  verticalAlign: 'middle'
}

export default ControlAcceso