import React, { useState, useEffect } from 'react'
import { Search, Edit, Trash2, Eye, Building, MapPin } from 'lucide-react'
import './Forms.css'

const ConsultaSalones = () => {
  const [salones, setSalones] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterUbicacion, setFilterUbicacion] = useState('')
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [selectedSalon, setSelectedSalon] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('view')

  useEffect(() => {
    cargarSalones()
  }, [])

  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    const timeout = setTimeout(() => {
      cargarSalones()
    }, 300)
    
    setSearchTimeout(timeout)
    
    return () => clearTimeout(timeout)
  }, [searchTerm, filterUbicacion])

  const cargarSalones = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (filterUbicacion) params.append('ubicacion', filterUbicacion)
      
      const url = `http://localhost:5000/api/salones${params.toString() ? '?' + params.toString() : ''}`
      const respuesta = await fetch(url)
      
      if (respuesta.ok) {
        const datos = await respuesta.json()
        setSalones(datos)
      }
    } catch (error) {
      console.error('Error al cargar salones:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleView = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/salones/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedSalon(data)
        setModalType('view')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del salón')
    }
  }

  const handleEdit = async (id) => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/salones/${id}`)
      if (respuesta.ok) {
        const data = await respuesta.json()
        setSelectedSalon(data)
        setModalType('edit')
        setShowModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error al cargar datos del salón')
    }
  }

  const handleSaveEdit = async () => {
    try {
      const respuesta = await fetch(`http://localhost:5000/api/salones/${selectedSalon._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedSalon)
      })
      
      if (respuesta.ok) {
        alert('✅ Salón actualizado exitosamente')
        setShowModal(false)
        cargarSalones()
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
    if (!confirm('¿Está seguro de eliminar este salón?')) return
    
    try {
      const respuesta = await fetch(`http://localhost:5000/api/salones/${id}`, {
        method: 'DELETE'
      })
      
      if (respuesta.ok) {
        alert('✅ Salón eliminado exitosamente')
        cargarSalones()
      } else {
        alert('❌ Error al eliminar salón')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error de conexión')
    }
  }

  const ubicaciones = [...new Set(salones.map(s => s.ubicacion))]

  return (
    <div className="table-container">
      <div className="table-header">
        <h1>Tabla de Salones</h1>
        <p>Gestiona todos los salones registrados en el sistema</p>
      </div>

      <div className="table-filters">
        <div className="search-box">
          <Search size={20} className="input-icon" />
          <input
            type="text"
            placeholder="Buscar por código, nombre o ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {ubicaciones.length > 1 && (
          <select 
            className="filter-select"
            value={filterUbicacion}
            onChange={(e) => setFilterUbicacion(e.target.value)}
          >
            <option value="">Todas las ubicaciones</option>
            {ubicaciones.map((ubicacion, index) => (
              <option key={index} value={ubicacion}>{ubicacion}</option>
            ))}
          </select>
        )}
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Capacidad</th>
              <th>Ubicación</th>
              <th>Recursos</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{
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
                    <p>Cargando salones...</p>
                  </div>
                </td>
              </tr>
            ) : salones.length === 0 ? (
              <tr>
                <td colSpan="7" style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#718096'
                }}>
                  <div>
                    <Building size={48} style={{marginBottom: '16px'}} />
                    <p>{searchTerm || filterUbicacion ? 'No se encontraron salones' : 'No hay salones registrados'}</p>
                    <p style={{fontSize: '14px'}}>
                      {searchTerm || filterUbicacion ? 'Intenta con otros términos de búsqueda' : 'Los salones aparecerán aquí cuando se registren'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              salones.map(salon => (
                <tr key={salon._id}>
                  <td><strong>{salon.codigo}</strong></td>
                  <td>{salon.nombre}</td>
                  <td>{salon.capacidad} personas</td>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                      <MapPin size={14} color="#667eea" />
                      {salon.ubicacion}
                    </div>
                  </td>
                  <td>{salon.recursos || '-'}</td>
                  <td>
                    <span className={`status-badge ${salon.activo ? 'active' : 'inactive'}`}>
                      {salon.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="action-btn edit"
                        title="Ver detalles"
                        onClick={() => handleView(salon._id)}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="action-btn edit"
                        title="Editar"
                        onClick={() => handleEdit(salon._id)}
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDelete(salon._id)}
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

      {/* Modal para Ver/Editar */}
      {showModal && selectedSalon && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modalType === 'view' ? 'Detalles del Salón' : 'Editar Salón'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {modalType === 'view' ? (
                <div className="details-grid">
                  <div className="detail-item">
                    <strong>Código:</strong>
                    <span>{selectedSalon.codigo}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Nombre:</strong>
                    <span>{selectedSalon.nombre}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Capacidad:</strong>
                    <span>{selectedSalon.capacidad} personas</span>
                  </div>
                  <div className="detail-item">
                    <strong>Ubicación:</strong>
                    <span>{selectedSalon.ubicacion}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Recursos:</strong>
                    <span>{selectedSalon.recursos || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Descripción:</strong>
                    <span>{selectedSalon.descripcion || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Estado:</strong>
                    <span className={`status-badge ${selectedSalon.activo ? 'active' : 'inactive'}`}>
                      {selectedSalon.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <strong>Fecha de Registro:</strong>
                    <span>{new Date(selectedSalon.fechaRegistro).toLocaleDateString()}</span>
                  </div>
                </div>
              ) : (
                <div className="edit-form">
                  <div className="input-group">
                    <label>Código</label>
                    <input
                      type="text"
                      value={selectedSalon.codigo}
                      onChange={(e) => setSelectedSalon({...selectedSalon, codigo: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Nombre</label>
                    <input
                      type="text"
                      value={selectedSalon.nombre}
                      onChange={(e) => setSelectedSalon({...selectedSalon, nombre: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Capacidad</label>
                    <input
                      type="number"
                      value={selectedSalon.capacidad}
                      onChange={(e) => setSelectedSalon({...selectedSalon, capacidad: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Ubicación</label>
                    <input
                      type="text"
                      value={selectedSalon.ubicacion}
                      onChange={(e) => setSelectedSalon({...selectedSalon, ubicacion: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Recursos</label>
                    <input
                      type="text"
                      value={selectedSalon.recursos || ''}
                      onChange={(e) => setSelectedSalon({...selectedSalon, recursos: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Descripción</label>
                    <textarea
                      value={selectedSalon.descripcion || ''}
                      onChange={(e) => setSelectedSalon({...selectedSalon, descripcion: e.target.value})}
                      rows="3"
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

export default ConsultaSalones
