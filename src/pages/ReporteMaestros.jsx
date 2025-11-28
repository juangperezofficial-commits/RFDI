import { useState, useEffect } from 'react';
import { GraduationCap, Download } from 'lucide-react';
import './Forms.css';
import './ReporteAsistencias.css';

const ReporteMaestros = () => {
  const [asistencias, setAsistencias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0
  });

  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    conSalida: 0,
    dentroEdificio: 0
  });

  useEffect(() => {
    const hoy = new Date().toISOString().split('T')[0];
    setFechaInicio(hoy);
    setFechaFin(hoy);
  }, []);

  useEffect(() => {
    if (fechaInicio || fechaFin) {
      cargarAsistencias();
    }
  }, [fechaInicio, fechaFin, busqueda, paginacion.page, paginacion.limit]);

  const cargarAsistencias = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (fechaInicio) params.append('fechaInicio', fechaInicio);
      if (fechaFin) params.append('fechaFin', fechaFin);
      params.append('tipo', 'maestro');
      if (busqueda) params.append('search', busqueda);
      params.append('page', paginacion.page);
      params.append('limit', paginacion.limit);

      const response = await fetch(`http://localhost:5000/api/asistencias/reporte?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setAsistencias(data.asistencias);
        calcularEstadisticas(data.asistencias);
        setPaginacion(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }));
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularEstadisticas = (datos) => {
    const stats = {
      total: datos.length,
      conSalida: datos.filter(a => a.horaSalida).length,
      dentroEdificio: datos.filter(a => !a.horaSalida).length
    };
    setEstadisticas(stats);
  };

  const exportarExcel = () => {
    if (asistencias.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    const headers = ['Fecha', 'Nombre', 'Matrícula', 'Departamento', 'Salón', 'Entrada', 'Salida', 'Duración'];
    const rows = asistencias.map(a => [
      a.fecha,
      a.nombre,
      a.matricula,
      a.departamento || '-',
      a.salonNombre,
      formatearHora(a.horaEntrada),
      a.horaSalida ? formatearHora(a.horaSalida) : 'Dentro',
      a.duracion ? a.duracion + ' min' : '-'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_maestros_${fechaInicio}_${fechaFin}.csv`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatearHora = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  const cambiarPagina = (nuevaPagina) => {
    setPaginacion(prev => ({ ...prev, page: nuevaPagina }));
  };

  const cambiarLimite = (nuevoLimite) => {
    setPaginacion({ page: 1, limit: parseInt(nuevoLimite), total: paginacion.total, totalPages: 0 });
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

  return (
    <div className="reporte-container">
      <div className="reporte-header">
        <div>
          <h1><GraduationCap size={28} /> Reporte de Maestros</h1>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-card-reporte">
        <h3>🔍 Filtros</h3>
        <div className="filters-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="filter-field">
            <label>📅 Fecha Inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>📅 Fecha Fin</label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>🔍 Buscar</label>
            <input
              type="text"
              placeholder="Nombre o matrícula..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="stats-grid-reporte">
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">👨‍🏫</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.total}</div>
            <div className="stat-label-reporte">Total Registros</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">🚪</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.conSalida}</div>
            <div className="stat-label-reporte">Con Salida</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">🏢</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.dentroEdificio}</div>
            <div className="stat-label-reporte">Dentro del Edificio</div>
          </div>
        </div>
      </div>

      {/* Botón Exportar */}
      <div className="export-buttons">
        <button
          onClick={exportarExcel}
          disabled={loading || asistencias.length === 0}
          className="btn-export-excel"
        >
          <Download size={18} />
          <span>Exportar a Excel (CSV)</span>
        </button>
      </div>

      {/* Tabla */}
      <div className="reporte-table-card">
        <div className="reporte-table-wrapper">
          <table className="reporte-table">
            <thead>
              <tr>
                <th>FECHA</th>
                <th>NOMBRE</th>
                <th>MATRÍCULA</th>
                <th>DEPARTAMENTO</th>
                <th>SALÓN</th>
                <th>ENTRADA</th>
                <th>SALIDA</th>
                <th>DURACIÓN</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="loading-state-reporte">
                    <p>Cargando datos...</p>
                  </td>
                </tr>
              ) : asistencias.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-state-reporte">
                    <GraduationCap size={48} />
                    <p>No se encontraron registros de maestros</p>
                  </td>
                </tr>
              ) : (
                asistencias.map(asistencia => (
                  <tr key={asistencia._id}>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{asistencia.fecha}</td>
                    <td><strong style={{ color: '#000000', fontWeight: 600 }}>{asistencia.nombre}</strong></td>
                    <td><strong style={{ color: '#000000', fontWeight: 600 }}>{asistencia.matricula}</strong></td>
                    <td>{asistencia.departamento || '-'}</td>
                    <td>{asistencia.salonNombre}</td>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{formatearHora(asistencia.horaEntrada)}</td>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{asistencia.horaSalida ? formatearHora(asistencia.horaSalida) : '-'}</td>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{asistencia.duracion ? `${asistencia.duracion} min` : '-'}</td>
                    <td>
                      <span className={`status-badge-reporte ${asistencia.horaSalida ? 'inactive' : 'active'}`}>
                        {asistencia.horaSalida ? 'Salió' : 'Dentro'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Paginación */}
        {paginacion.totalPages > 1 && asistencias.length > 0 && (
          <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Mostrando {((paginacion.page - 1) * paginacion.limit) + 1}-{Math.min(paginacion.page * paginacion.limit, paginacion.total)} de {paginacion.total} registros</span>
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
              <span>registros</span>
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
      </div>
    </div>
  );
};

export default ReporteMaestros;
