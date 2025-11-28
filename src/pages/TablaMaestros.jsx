import React, { useState, useEffect } from 'react'
import { GraduationCap, Search, Edit, Trash2, Eye } from 'lucide-react'
import './Forms.css'

const TablaMaestros = () => {
  const [maestros, setMaestros] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterDepartamento, setFilterDepartamento] = useState('')
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [selectedMaestro, setSelectedMaestro] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('view')
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0
  })

  useEffect(() => {
    cargarMaestros()
  }, [])

  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    const timeout = setTimeout(() => {
      setPaginacion(prev => ({ ...prev, page: 1 }))
      cargarMaestros()
    }, 300)
    
    setSearchTimeout(timeout)
    
    return () => clearTimeout(timeout)
  }, [searchTerm, filterDepartamento])
  
  useEffect(() => {
    cargarMaestros()
  }, [paginacion.page, paginacion.limit])

  const cargarMaestros = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (filterDepartamento) params.append('departamento', filterDepartamento)
      params.append('page', paginacion.page)
      params.append('limit', paginacion.limit)
      
      const url = `http://localhost:5000/api/maestros?${params.toString()}`
      const respuesta = await fetch(url)
      
      if (respuesta.ok) {
        const datos = await respuesta.json()
        setMaestros(datos.maestros)
        setPaginacion(prev => ({
          ...prev,
          total: datos.pagination.total,
          totalPages: datos.pagination.totalPages
        }))
      }
    } catch (error) {
      console.error('Error al cargar maestros:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Está seguro de eliminar este maestro?')) return
    
    try {
      const respuesta = await fetch(`http://localhost:5000/api/maestros/${id}`, {
        method: 'DELETE'
      })
      
      if (respuesta.ok) {
        alert('✅ Maestro eliminado exitosamente')
        cargarMaestros()
      } else {
        alert('❌ Error al eliminar maestro')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error de conexión')
    }
  }

  const departamentos = ['Sistemas Computacionales', 'Ingeniería Industrial', 'Ingeniería Civil', 'Ciencias Básicas', 'Administración', 'Electromecánica']

  const handleView = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/maestros/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedMaestro(data)
        setModalType('view')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del maestro')
    }
  }

  const handleEdit = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/maestros/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedMaestro(data)
        setModalType('edit')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del maestro')
    }
  }

  const handleSaveEdit = async () => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/maestros/${selectedMaestro._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedMaestro)
      })
      
      if (respuesta.ok) {
        alert('✅ Maestro actualizado exitosamente')
        setShowModal(false)
        cargarMaestros()
      } else {
        const error = await respuesta.json()
        alert(`❌ Error: ${error.message}`)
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
        <h1>Tabla de Maestros</h1>
        <p>Gestiona todos los maestros registrados en el sistema</p>
      </div>

      <div className="table-filters">
        <div className="search-box">
          <Search size={20} className="input-icon" />
          <input
            type="text"
            placeholder="Buscar por nombre, matrícula, email o RFID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {departamentos.length > 1 && (
          <select 
            className="filter-select"
            value={filterDepartamento}
            onChange={(e) => setFilterDepartamento(e.target.value)}
          >
            <option value="">Todos los departamentos</option>
            {departamentos.map((depto, index) => (
              <option key={index} value={depto}>{depto}</option>
            ))}
          </select>
        )}
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Matrícula</th>
              <th>Departamento</th>
              <th>Especialidad</th>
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
                    <p>Cargando maestros...</p>
                  </div>
                </td>
              </tr>
            ) : maestros.length === 0 ? (
              <tr>
                <td colSpan="9" style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#718096'
                }}>
                  <div>
                    <GraduationCap size={48} style={{marginBottom: '16px'}} />
                    <p>{searchTerm || filterDepartamento ? 'No se encontraron maestros' : 'No hay maestros registrados'}</p>
                    <p style={{fontSize: '14px'}}>
                      {searchTerm || filterDepartamento ? 'Intenta con otros términos de búsqueda' : 'Los maestros aparecerán aquí cuando se registren'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              maestros.map(maestro => (
                <tr key={maestro._id}>
                  <td>{maestro.nombre}</td>
                  <td><strong>{maestro.matricula}</strong></td>
                  <td>{maestro.departamento}</td>
                  <td>{maestro.especialidad || '-'}</td>
                  <td>{maestro.email || '-'}</td>
                  <td>{maestro.telefono || '-'}</td>
                  <td>{maestro.rfid}</td>
                  <td>
                    <span className={`status-badge ${maestro.activo ? 'active' : 'inactive'}`}>
                      {maestro.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleView(maestro._id)}
                        title="Ver detalles"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEdit(maestro._id)}
                        title="Editar"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDelete(maestro._id)}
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
            <span>Mostrando {((paginacion.page - 1) * paginacion.limit) + 1}-{Math.min(paginacion.page * paginacion.limit, paginacion.total)} de {paginacion.total} maestros</span>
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
      {showModal && selectedMaestro && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modalType === 'view' ? 'Detalles del Maestro' : 'Editar Maestro'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {modalType === 'view' ? (
                <div className="details-grid">
                  <div className="detail-item">
                    <strong>Nombre:</strong>
                    <span>{selectedMaestro.nombre}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Matrícula:</strong>
                    <span>{selectedMaestro.matricula}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Departamento:</strong>
                    <span>{selectedMaestro.departamento}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Especialidad:</strong>
                    <span>{selectedMaestro.especialidad || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Email:</strong>
                    <span>{selectedMaestro.email}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Teléfono:</strong>
                    <span>{selectedMaestro.telefono}</span>
                  </div>
                  <div className="detail-item">
                    <strong>RFID:</strong>
                    <span>{selectedMaestro.rfid}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Estado:</strong>
                    <span className={`status-badge ${selectedMaestro.activo ? 'active' : 'inactive'}`}>
                      {selectedMaestro.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <strong>Fecha de Registro:</strong>
                    <span>{new Date(selectedMaestro.fechaRegistro).toLocaleDateString()}</span>
                  </div>
                </div>
              ) : (
                <div className="edit-form">
                  <div className="input-group">
                    <label>Nombre</label>
                    <input
                      type="text"
                      value={selectedMaestro.nombre}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, nombre: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Matrícula</label>
                    <input
                      type="text"
                      value={selectedMaestro.matricula}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, matricula: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Departamento</label>
                    <select
                      value={selectedMaestro.departamento}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, departamento: e.target.value})}
                    >
                      {departamentos.map((depto, index) => (
                        <option key={index} value={depto}>{depto}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Especialidad</label>
                    <input
                      type="text"
                      value={selectedMaestro.especialidad || ''}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, especialidad: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={selectedMaestro.email}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, email: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Teléfono</label>
                    <input
                      type="tel"
                      value={selectedMaestro.telefono}
                      onChange={(e) => setSelectedMaestro({...selectedMaestro, telefono: e.target.value})}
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

export default TablaMaestros
