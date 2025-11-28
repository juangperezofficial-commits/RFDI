import React, { useState, useEffect } from 'react'
import { Search, Edit, Trash2, Eye, Users } from 'lucide-react'
import './Forms.css'

const TablaAlumnos = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCarrera, setFilterCarrera] = useState('')
  const [alumnos, setAlumnos] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [selectedAlumno, setSelectedAlumno] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('view') // 'view' o 'edit'
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0
  })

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
      setPaginacion(prev => ({ ...prev, page: 1 })) // Resetear a página 1 al buscar
      cargarAlumnos()
    }, 300) // Esperar 300ms después del último cambio
    
    setSearchTimeout(timeout)
    
    return () => clearTimeout(timeout)
  }, [searchTerm, filterCarrera])
  
  // Cargar cuando cambie la paginación
  useEffect(() => {
    cargarAlumnos()
  }, [paginacion.page, paginacion.limit])

  const cargarAlumnos = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (filterCarrera) params.append('carrera', filterCarrera)
      params.append('page', paginacion.page)
      params.append('limit', paginacion.limit)
      
      const url = `http://localhost:5000/api/alumnos?${params.toString()}`
      const respuesta = await fetch(url)
      
      if (respuesta.ok) {
        const datos = await respuesta.json()
        setAlumnos(datos.alumnos)
        setPaginacion(prev => ({
          ...prev,
          total: datos.pagination.total,
          totalPages: datos.pagination.totalPages
        }))
      }
    } catch (error) {
      console.error('Error al cargar alumnos:', error)
    } finally {
      setLoading(false)
    }
  }

  const carreras = ['Ingeniería Industrial', 'Sistemas Computacionales']
  const filteredAlumnos = alumnos

  const handleView = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/alumnos/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedAlumno(data)
        setModalType('view')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del alumno')
    }
  }

  const handleEdit = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/alumnos/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedAlumno(data)
        setModalType('edit')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del alumno')
    }
  }

  const handleSaveEdit = async () => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/alumnos/${selectedAlumno._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedAlumno)
      })
      
      if (respuesta.ok) {
        alert('✅ Alumno actualizado exitosamente')
        setShowModal(false)
        cargarAlumnos()
      } else {
        const error = await respuesta.json()
        alert(`❌ Error: ${error.message}`)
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

  const cambiarPagina = (nuevaPagina) => {
    setPaginacion(prev => ({ ...prev, page: nuevaPagina }))
  }

  const cambiarLimite = (nuevoLimite) => {
    setPaginacion({ page: 1, limit: parseInt(nuevoLimite), total: paginacion.total, totalPages: 0 })
  }

  const generarNumerosPagina = () => {
    const paginas = []
    const { page, totalPages } = paginacion
    
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        paginas.push(i)
      }
    } else {
      if (page <= 4) {
        paginas.push(1, 2, 3, 4, 5, '...', totalPages)
      } else if (page >= totalPages - 3) {
        paginas.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
      } else {
        paginas.push(1, '...', page - 1, page, page + 1, '...', totalPages)
      }
    }
    
    return paginas
  }

  return (
    <div className="table-container">
      <div className="table-header">
        <h1>Tabla de Alumnos</h1>
        <p>Gestiona todos los alumnos registrados en el sistema</p>
      </div>

      <div className="table-filters">
        <div className="search-box">
          <Search size={20} className="input-icon" />
          <input
            type="text"
            placeholder="Buscar por nombre, apellido o matrícula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {carreras.length > 1 && (
          <select 
            className="filter-select"
            value={filterCarrera}
            onChange={(e) => setFilterCarrera(e.target.value)}
          >
            <option value="">Todas las carreras</option>
            {carreras.map((carrera, index) => (
              <option key={index} value={carrera}>{carrera}</option>
            ))}
          </select>
        )}
      </div>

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
              <th>RFID ID</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#718096'
                }}>
                  <div>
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
                </td>
              </tr>
            ) : filteredAlumnos.length === 0 ? (
              <tr>
                <td colSpan="9" style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#718096'
                }}>
                  <div>
                    <Users size={48} style={{marginBottom: '16px'}} />
                    <p>{searchTerm || filterCarrera ? 'No se encontraron alumnos' : 'No hay alumnos registrados'}</p>
                    <p style={{fontSize: '14px'}}>
                      {searchTerm || filterCarrera ? 'Intenta con otros términos de búsqueda' : 'Los alumnos aparecerán aquí cuando se registren en el sistema'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAlumnos.map(alumno => (
                <tr key={alumno._id}>
                  <td><strong>{alumno.matricula || 'N/A'}</strong></td>
                  <td>{alumno.nombre}</td>
                  <td>{alumno.carrera}</td>
                  <td>{alumno.semestre || '-'}</td>
                  <td>{alumno.email || '-'}</td>
                  <td>{alumno.telefono || '-'}</td>
                  <td>{alumno.rfid}</td>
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
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Paginación */}
      {paginacion.totalPages > 1 && (
        <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Mostrando {((paginacion.page - 1) * paginacion.limit) + 1}-{Math.min(paginacion.page * paginacion.limit, paginacion.total)} de {paginacion.total} alumnos</span>
            <span style={{ margin: '0 8px' }}>|</span>
            <span>Mostrar</span>
            <select 
              value={paginacion.limit} 
              onChange={(e) => cambiarLimite(e.target.value)}
              style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            <span>por página</span>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              onClick={() => cambiarPagina(paginacion.page - 1)}
              disabled={paginacion.page === 1}
              style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e0', background: paginacion.page === 1 ? '#f7fafc' : 'white', cursor: paginacion.page === 1 ? 'not-allowed' : 'pointer', fontWeight: 500 }}
            >
              « Anterior
            </button>

            {generarNumerosPagina().map((num, index) => (
              num === '...' ? (
                <span key={`ellipsis-${index}`} style={{ padding: '8px' }}>...</span>
              ) : (
                <button
                  key={num}
                  onClick={() => cambiarPagina(num)}
                  style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e0', background: paginacion.page === num ? '#667eea' : 'white', color: paginacion.page === num ? 'white' : '#2d3748', cursor: 'pointer', fontWeight: paginacion.page === num ? 600 : 500 }}
                >
                  {num}
                </button>
              )
            ))}

            <button 
              onClick={() => cambiarPagina(paginacion.page + 1)}
              disabled={paginacion.page === paginacion.totalPages}
              style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e0', background: paginacion.page === paginacion.totalPages ? '#f7fafc' : 'white', cursor: paginacion.page === paginacion.totalPages ? 'not-allowed' : 'pointer', fontWeight: 500 }}
            >
              Siguiente »
            </button>
          </div>
        </div>
      )}

      {/* Modal para Ver/Editar */}
      {showModal && selectedAlumno && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modalType === 'view' ? 'Detalles del Alumno' : 'Editar Alumno'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {modalType === 'view' ? (
                <div className="details-grid">
                  <div className="detail-item">
                    <strong>Matrícula:</strong>
                    <span>{selectedAlumno.matricula}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Nombre:</strong>
                    <span>{selectedAlumno.nombre}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Carrera:</strong>
                    <span>{selectedAlumno.carrera}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Semestre:</strong>
                    <span>{selectedAlumno.semestre || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Email:</strong>
                    <span>{selectedAlumno.email}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Teléfono:</strong>
                    <span>{selectedAlumno.telefono}</span>
                  </div>
                  <div className="detail-item">
                    <strong>RFID:</strong>
                    <span>{selectedAlumno.rfid}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Estado:</strong>
                    <span className={`status-badge ${selectedAlumno.activo ? 'active' : 'inactive'}`}>
                      {selectedAlumno.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <strong>Fecha de Registro:</strong>
                    <span>{new Date(selectedAlumno.fechaRegistro).toLocaleDateString()}</span>
                  </div>
                </div>
              ) : (
                <div className="edit-form">
                  <div className="input-group">
                    <label>Nombre</label>
                    <input
                      type="text"
                      value={selectedAlumno.nombre}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, nombre: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Matrícula</label>
                    <input
                      type="text"
                      value={selectedAlumno.matricula}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, matricula: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Carrera</label>
                    <select
                      value={selectedAlumno.carrera}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, carrera: e.target.value})}
                    >
                      {carreras.map((carrera, index) => (
                        <option key={index} value={carrera}>{carrera}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Semestre</label>
                    <input
                      type="text"
                      value={selectedAlumno.semestre || ''}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, semestre: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={selectedAlumno.email}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, email: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Teléfono</label>
                    <input
                      type="tel"
                      value={selectedAlumno.telefono}
                      onChange={(e) => setSelectedAlumno({...selectedAlumno, telefono: e.target.value})}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                {modalType === 'view' ? 'Cerrar' : 'Cancelar'}
              </button>
              {modalType === 'edit' && (
                <button className="btn btn-primary" onClick={handleSaveEdit}>
                  Guardar Cambios
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TablaAlumnos
