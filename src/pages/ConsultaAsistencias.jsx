import { useState, useEffect } from 'react';
import './Forms.css';
import '../styles/ESP32.css';
import './ConsultaAsistencias.css';

const ConsultaAsistencias = () => {
  const [asistencias, setAsistencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    tipo: '',
    fecha: '',
    nombre: ''
  });
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    cargarAsistencias();
  }, [filtros.tipo, filtros.fecha, filtros.nombre, paginacion.page, paginacion.limit]);

  const cargarAsistencias = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtros.tipo) params.append('tipo', filtros.tipo);
      if (filtros.fecha) params.append('fecha', filtros.fecha);
      if (filtros.nombre) params.append('nombre', filtros.nombre);
      params.append('page', paginacion.page);
      params.append('limit', paginacion.limit);

      const response = await fetch(`http://localhost:5000/api/esp32/asistencias?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setAsistencias(data.asistencias);
        setPaginacion(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }));
      }
    } catch (error) {
      console.error('Error cargando asistencias:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      tipo: '',
      fecha: '',
      nombre: ''
    });
    setPaginacion(prev => ({ ...prev, page: 1 }));
  };

  const cambiarPagina = (nuevaPagina) => {
    setPaginacion(prev => ({ ...prev, page: nuevaPagina }));
  };

  const cambiarLimite = (nuevoLimite) => {
    setPaginacion({ page: 1, limit: parseInt(nuevoLimite), total: paginacion.total, totalPages: 0 });
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const generarNumerosPagina = () => {
    const paginas = [];
    const { page, totalPages } = paginacion;
    
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        paginas.push(i);
      }
    } else {
      if (page <= 4) {
        paginas.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (page >= totalPages - 3) {
        paginas.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        paginas.push(1, '...', page - 1, page, page + 1, '...', totalPages);
      }
    }
    
    return paginas;
  };

  const exportarCSV = () => {
    const headers = ['Fecha,Nombre,Tipo,Acción,RFID'];
    const rows = asistencias.map(a => 
      `${formatearFecha(a.fecha)},${a.nombre},${a.tipo},${a.accion},${a.rfid}`
    );
    
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `asistencias_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="consulta-container">
      <div className="consulta-header">
        <div className="header-content">
          <h1 style={{ color: '#000000', fontWeight: 700, fontSize: '28px', margin: 0 }}>
            📊 Historia de Asistencias
          </h1>
        </div>
        <button onClick={exportarCSV} className="btn-export" disabled={asistencias.length === 0}>
          <span style={{ fontSize: '18px' }}>📥</span>
          <span>Exportar CSV</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="filters-card">
        <div className="filters-row">
          <div className="filter-item">
            <label style={{ color: '#000000', fontWeight: 600, fontSize: '14px' }}>🔍 Nombre</label>
            <input
              type="text"
              name="nombre"
              placeholder="Buscar por nombre..."
              value={filtros.nombre}
              onChange={handleFiltroChange}
              className="filter-input"
            />
          </div>

          <div className="filter-item">
            <label style={{ color: '#000000', fontWeight: 600, fontSize: '14px' }}>👤 Tipo</label>
            <select 
              name="tipo" 
              value={filtros.tipo} 
              onChange={handleFiltroChange}
              className="filter-select"
            >
              <option value="">Todos</option>
              <option value="alumno">Alumnos</option>
              <option value="maestro">Maestros</option>
            </select>
          </div>

          <div className="filter-item">
            <label style={{ color: '#000000', fontWeight: 600, fontSize: '14px' }}>📅 Fecha</label>
            <input
              type="date"
              name="fecha"
              value={filtros.fecha}
              onChange={handleFiltroChange}
              className="filter-input"
            />
          </div>

          <button onClick={limpiarFiltros} className="btn-clear">
            <span style={{ fontSize: '16px' }}>🗑️</span>
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="table-card">
        {loading ? (
          <div className="loading-state">
            <div className="spinner-ring"></div>
            <p style={{ color: '#000000', fontWeight: 600, fontSize: '16px', marginTop: '20px' }}>Cargando asistencias...</p>
          </div>
        ) : asistencias.length === 0 ? (
          <div className="empty-state-modern">
            <div className="empty-icon">📭</div>
            <h3 style={{ color: '#000000', fontWeight: 700, fontSize: '20px', margin: '16px 0 8px 0' }}>
              No hay asistencias registradas
            </h3>
            <p style={{ color: '#718096', fontSize: '14px', margin: 0 }}>
              Las asistencias aparecerán aquí cuando se detecten tarjetas RFID
            </p>
          </div>
        ) : (
          <>
            <div className="results-bar">
              <p style={{ color: '#000000', fontWeight: 600, fontSize: '14px', margin: 0 }}>
                📊 Mostrando {((paginacion.page - 1) * paginacion.limit) + 1}-{Math.min(paginacion.page * paginacion.limit, paginacion.total)} de {paginacion.total} registro{paginacion.total !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="table-scroll">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th style={{ color: '#000000', fontWeight: 700, fontSize: '13px' }}>📅 FECHA Y HORA</th>
                    <th style={{ color: '#000000', fontWeight: 700, fontSize: '13px' }}>👤 NOMBRE</th>
                    <th style={{ color: '#000000', fontWeight: 700, fontSize: '13px' }}>🏷️ TIPO</th>
                    <th style={{ color: '#000000', fontWeight: 700, fontSize: '13px' }}>🚪 ACCIÓN</th>
                    <th style={{ color: '#000000', fontWeight: 700, fontSize: '13px' }}>🆔 RFID</th>
                  </tr>
                </thead>
                <tbody>
                  {asistencias.map(asistencia => (
                    <tr key={asistencia._id}>
                      <td style={{ color: '#000000', fontWeight: 500 }}>{formatearFecha(asistencia.fecha)}</td>
                      <td>
                        <strong style={{ color: '#000000', fontWeight: 600, fontSize: '14px' }}>
                          {asistencia.nombre}
                        </strong>
                      </td>
                      <td>
                        <span className={`badge badge-${asistencia.tipo}`}>
                          {asistencia.tipo === 'alumno' ? '🎓' : '👨‍🏫'} {asistencia.tipo.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${asistencia.accion}`}>
                          {asistencia.accion === 'entrada' ? '🚪 ENTRADA' : '🚪 SALIDA'}
                        </span>
                      </td>
                      <td>
                        <code className="rfid-code" style={{ color: '#000000', fontWeight: 600 }}>
                          {asistencia.rfid}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Paginación */}
            {paginacion.totalPages > 1 && (
              <div className="pagination-container">
                <div className="pagination-info">
                  <span>Mostrar</span>
                  <select 
                    value={paginacion.limit} 
                    onChange={(e) => cambiarLimite(e.target.value)}
                  >
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                  <span>registros</span>
                </div>

                <div className="pagination-controls">
                  <button 
                    className="pagination-btn"
                    onClick={() => cambiarPagina(paginacion.page - 1)}
                    disabled={paginacion.page === 1}
                  >
                    « Anterior
                  </button>

                  <div className="pagination-numbers">
                    {generarNumerosPagina().map((num, index) => (
                      num === '...' ? (
                        <div key={`ellipsis-${index}`} className="pagination-ellipsis">...</div>
                      ) : (
                        <button
                          key={num}
                          className={`pagination-number ${paginacion.page === num ? 'active' : ''}`}
                          onClick={() => cambiarPagina(num)}
                        >
                          {num}
                        </button>
                      )
                    ))}
                  </div>

                  <button 
                    className="pagination-btn"
                    onClick={() => cambiarPagina(paginacion.page + 1)}
                    disabled={paginacion.page === paginacion.totalPages}
                  >
                    Siguiente »
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ConsultaAsistencias;
