import React, { useState, useEffect } from 'react'
import { Search, Filter, Download, User, Eye, Edit, Trash2 } from 'lucide-react'
import './Forms.css'

const ConsultaAlumnos = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    carrera: '',
    semestre: '',
    estado: ''
  })
  const [alumnos, setAlumnos] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [modalVer, setModalVer] = useState(false)
  const [modalEditar, setModalEditar] = useState(false)
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null)
  const [formularioEdicion, setFormularioEdicion] = useState({})

  // Cargar alumnos desde el backend al iniciar
  useEffect(() => {
    cargarAlumnos()
  }, [])

  // Búsqueda con debounce para evitar muchas consultas
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    const timeout = setTimeout(() => {
      cargarAlumnos()
    }, 300) // Esperar 300ms después del último cambio
    
    setSearchTimeout(timeout)
    
    return () => clearTimeout(timeout)
  }, [searchTerm, filters])

  const cargarAlumnos = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (filters.carrera) params.append('carrera', filters.carrera)
      if (filters.semestre) params.append('semestre', filters.semestre)
      
      const url = `http://localhost:5000/api/alumnos${params.toString() ? '?' + params.toString() : ''}`
      const respuesta = await fetch(url)
      
      if (respuesta.ok) {
        const datos = await respuesta.json()
        // El backend ahora devuelve {alumnos, pagination}
        setAlumnos(datos.alumnos || datos)
      }
    } catch (error) {
      console.error('Error al cargar alumnos:', error)
    } finally {
      setLoading(false)
    }
  }

  const carreras = ['Sistemas Computacionales', 'Ingeniería Industrial', 'Ingeniería Civil', 'Administración', 'Electromecánica']
  const semestres = ['1°', '2°', '3°', '4°', '5°', '6°', '7°', '8°', '9°']

  const handleView = (id) => {
    const alumno = alumnos.find(a => a._id === id)
    setAlumnoSeleccionado(alumno)
    setModalVer(true)
  }

  const handleEdit = (id) => {
    const alumno = alumnos.find(a => a._id === id)
    setAlumnoSeleccionado(alumno)
    setFormularioEdicion({
      nombre: alumno.nombre,
      carrera: alumno.carrera,
      semestre: alumno.semestre || '',
      email: alumno.email || '',
      telefono: alumno.telefono || '',
      matricula: alumno.matricula,
      rfid: alumno.rfid
    })
    setModalEditar(true)
  }

  const guardarEdicion = async () => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/alumnos/${alumnoSeleccionado._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formularioEdicion)
      })

      if (respuesta.ok) {
        alert('✅ Alumno actualizado exitosamente')
        setModalEditar(false)
        cargarAlumnos()
      } else {
        const error = await respuesta.json()
        alert(`❌ ${error.message || 'Error al actualizar alumno'}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error de conexión')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Está seguro de eliminar este alumno?')) return
    
    try {
      const respuesta = await fetch(`http://localhost:5000/api/alumnos/${id}`, {
        method: 'DELETE'
      })
      
      if (respuesta.ok) {
        alert('✅ Alumno eliminado exitosamente')
        cargarAlumnos() // Recargar la lista
      } else {
        alert('❌ Error al eliminar alumno')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error de conexión')
    }
  }

  const exportarResultados = () => {
    const datos = alumnos.map(alumno => ({
      Matrícula: alumno.matricula || 'N/A',
      Nombre: alumno.nombre,
      Carrera: alumno.carrera,
      Semestre: alumno.semestre || '-',
      Email: alumno.email || '-',
      Teléfono: alumno.telefono || '-',
      Estado: alumno.activo ? 'Activo' : 'Inactivo'
    }))
    
    const csv = [
      Object.keys(datos[0]).join(','),
      ...datos.map(row => Object.values(row).join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'alumnos.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <div>
          <h1>Consulta de Alumnos</h1>
          <p>Busca y consulta información detallada de los alumnos</p>
        </div>
        <button className="btn btn-primary" onClick={exportarResultados} disabled={alumnos.length === 0}>
          <Download size={20} />
          Exportar Resultados ({alumnos.length})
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
                {carreras.map((carrera, index) => (
                  <option key={index} value={carrera}>{carrera}</option>
                ))}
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
                {semestres.map((semestre, index) => (
                  <option key={index} value={semestre}>{semestre}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        {/* Resultados de la búsqueda */}
        <div className="form-section">
          <h3>Resultados ({alumnos.length} alumnos encontrados)</h3>
          
          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: '#718096'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                border: '4px solid #e2e8f0',
                borderTop: '4px solid #3182ce',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 16px'
              }}></div>
              <p>Cargando alumnos...</p>
            </div>
          ) : alumnos.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: '#718096',
              background: 'rgba(248, 250, 252, 0.5)',
              borderRadius: '12px'
            }}>
              <User size={48} style={{marginBottom: '16px'}} />
              <p>{searchTerm || filters.carrera || filters.semestre ? 'No se encontraron alumnos' : 'No hay alumnos registrados'}</p>
              <p style={{fontSize: '14px'}}>
                {searchTerm || filters.carrera || filters.semestre ? 'Intenta con otros términos de búsqueda' : 'Registra alumnos para comenzar a usar las consultas'}
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Matrícula</th>
                    <th>Nombre Completo</th>
                    <th>Carrera</th>
                    <th>Semestre</th>
                    <th>Email</th>
                    <th>Teléfono</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnos.map(alumno => (
                    <tr key={alumno._id}>
                      <td>{alumno.matricula || 'N/A'}</td>
                      <td>{alumno.nombre}</td>
                      <td>{alumno.carrera}</td>
                      <td>{alumno.semestre || '-'}</td>
                      <td>{alumno.email || '-'}</td>
                      <td>{alumno.telefono || '-'}</td>
                      <td>
                        <span className={`status-badge ${alumno.activo ? 'active' : 'inactive'}`}>
                          {alumno.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button 
                            className="action-btn edit"
                            onClick={() => handleView(alumno._id)}
                            title="Ver detalles"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="action-btn edit"
                            onClick={() => handleEdit(alumno._id)}
                            title="Editar"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="action-btn delete"
                            onClick={() => handleDelete(alumno._id)}
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Ver Detalles */}
      {modalVer && alumnoSeleccionado && (
        <div className="modal-overlay" onClick={() => setModalVer(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles del Alumno</h2>
              <button className="modal-close" onClick={() => setModalVer(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="detail-item">
                  <strong>Nombre:</strong>
                  <span>{alumnoSeleccionado.nombre}</span>
                </div>
                <div className="detail-item">
                  <strong>Matrícula:</strong>
                  <span>{alumnoSeleccionado.matricula}</span>
                </div>
                <div className="detail-item">
                  <strong>Carrera:</strong>
                  <span>{alumnoSeleccionado.carrera}</span>
                </div>
                <div className="detail-item">
                  <strong>Semestre:</strong>
                  <span>{alumnoSeleccionado.semestre || 'No especificado'}</span>
                </div>
                <div className="detail-item">
                  <strong>Email:</strong>
                  <span>{alumnoSeleccionado.email || 'No especificado'}</span>
                </div>
                <div className="detail-item">
                  <strong>Teléfono:</strong>
                  <span>{alumnoSeleccionado.telefono || 'No especificado'}</span>
                </div>
                <div className="detail-item">
                  <strong>RFID:</strong>
                  <span><code>{alumnoSeleccionado.rfid}</code></span>
                </div>
                <div className="detail-item">
                  <strong>Estado:</strong>
                  <span className={`status-badge ${alumnoSeleccionado.activo ? 'active' : 'inactive'}`}>
                    {alumnoSeleccionado.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalVer(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar */}
      {modalEditar && alumnoSeleccionado && (
        <div className="modal-overlay" onClick={() => setModalEditar(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar Alumno</h2>
              <button className="modal-close" onClick={() => setModalEditar(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="edit-form">
                <div className="input-group">
                  <label>Nombre Completo</label>
                  <input
                    type="text"
                    value={formularioEdicion.nombre}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, nombre: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>Matrícula</label>
                  <input
                    type="text"
                    value={formularioEdicion.matricula}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, matricula: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>Carrera</label>
                  <select
                    value={formularioEdicion.carrera}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, carrera: e.target.value})}
                  >
                    {carreras.map((carrera, index) => (
                      <option key={index} value={carrera}>{carrera}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Semestre</label>
                  <select
                    value={formularioEdicion.semestre}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, semestre: e.target.value})}
                  >
                    <option value="">Sin especificar</option>
                    {semestres.map((semestre, index) => (
                      <option key={index} value={semestre}>{semestre}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formularioEdicion.email}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, email: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    value={formularioEdicion.telefono}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, telefono: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>RFID</label>
                  <input
                    type="text"
                    value={formularioEdicion.rfid}
                    onChange={(e) => setFormularioEdicion({...formularioEdicion, rfid: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalEditar(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarEdicion}>Guardar Cambios</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConsultaAlumnos
