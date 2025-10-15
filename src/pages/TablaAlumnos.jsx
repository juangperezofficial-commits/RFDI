import React, { useState } from 'react'
import { Search, Edit, Trash2, Eye, Users } from 'lucide-react'
import './Forms.css'

const TablaAlumnos = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCarrera, setFilterCarrera] = useState('')

  const alumnos = []

  const carreras = ['Ing. Sistemas', 'Ing. Industrial', 'Ing. Civil', 'Lic. Administración', 'Ing. Electromecánica', 'Ing. Gestión Empresarial']

  const filteredAlumnos = alumnos.filter(alumno => {
    const matchesSearch = alumno.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alumno.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alumno.matricula.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCarrera = filterCarrera === '' || alumno.carrera === filterCarrera
    return matchesSearch && matchesCarrera
  })

  const handleEdit = (id) => {
    console.log('Editar alumno:', id)
  }

  const handleDelete = (id) => {
    console.log('Eliminar alumno:', id)
    alert('¿Está seguro de eliminar este alumno?')
  }

  const handleView = (id) => {
    console.log('Ver alumno:', id)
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
            {filteredAlumnos.length === 0 ? (
              <tr>
                <td colSpan="9" style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#718096'
                }}>
                  <div>
                    <Users size={48} style={{marginBottom: '16px'}} />
                    <p>No hay alumnos registrados</p>
                    <p style={{fontSize: '14px'}}>Los alumnos aparecerán aquí cuando se registren en el sistema</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAlumnos.map(alumno => (
                <tr key={alumno.id}>
                  <td>{alumno.matricula}</td>
                  <td>{`${alumno.nombre} ${alumno.apellido}`}</td>
                  <td>{alumno.carrera}</td>
                  <td>{alumno.semestre}</td>
                  <td>{alumno.email}</td>
                  <td>{alumno.telefono}</td>
                  <td>{alumno.nfc_id}</td>
                  <td>
                    <span className={`status-badge ${alumno.estado.toLowerCase() === 'activo' ? 'active' : 'inactive'}`}>
                      {alumno.estado}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleView(alumno.id)}
                        title="Ver detalles"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEdit(alumno.id)}
                        title="Editar"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDelete(alumno.id)}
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
    </div>
  )
}

export default TablaAlumnos