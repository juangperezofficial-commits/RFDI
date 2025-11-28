import { useState, useEffect } from 'react';
import { Users, Download, Search } from 'lucide-react';
import './Forms.css';
import './ReporteAsistencias.css';

const ListaAlumnosCarrera = () => {
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [carreraFiltro, setCarreraFiltro] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [carreras, setCarreras] = useState([]);
  const [alumnosPorCarrera, setAlumnosPorCarrera] = useState({});
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    setPaginacion(prev => ({ ...prev, page: 1 }));
    cargarAlumnos();
  }, [carreraFiltro, busqueda]);
  
  useEffect(() => {
    cargarAlumnos();
  }, [paginacion.page, paginacion.limit]);

  const cargarAlumnos = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (carreraFiltro) params.append('carrera', carreraFiltro);
      if (busqueda) params.append('search', busqueda);
      params.append('page', paginacion.page);
      params.append('limit', paginacion.limit);

      const response = await fetch(`http://localhost:5000/api/alumnos?${params.toString()}`);
      const data = await response.json();

      setAlumnos(data.alumnos);
      organizarPorCarrera(data.alumnos);
      extraerCarreras(data.alumnos);
      setPaginacion(prev => ({
        ...prev,
        total: data.pagination.total,
        totalPages: data.pagination.totalPages
      }));
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const organizarPorCarrera = (data) => {
    const agrupado = data.reduce((acc, alumno) => {
      const carrera = alumno.carrera || 'Sin Carrera';
      if (!acc[carrera]) {
        acc[carrera] = [];
      }
      acc[carrera].push(alumno);
      return acc;
    }, {});
    setAlumnosPorCarrera(agrupado);
  };

  const extraerCarreras = (data) => {
    const carrerasUnicas = [...new Set(data.map(a => a.carrera).filter(Boolean))];
    setCarreras(carrerasUnicas.sort());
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

  const exportarExcel = () => {
    if (alumnos.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    const headers = ['Carrera', 'Nombre', 'Matrícula', 'Semestre', 'Email', 'Teléfono', 'RFID'];
    const rows = alumnos.map(a => [
      a.carrera || '-',
      a.nombre,
      a.matricula,
      a.semestre || '-',
      a.email || '-',
      a.telefono || '-',
      a.rfid
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `lista_alumnos_carrera_${new Date().toISOString().split('T')[0]}.csv`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="reporte-container">
      <div className="reporte-header">
        <div>
          <h1><Users size={28} /> Lista de Alumnos por Carrera</h1>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-card-reporte">
        <h3>🔍 Filtros</h3>
        <div className="filters-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <div className="filter-field">
            <label>🎓 Carrera</label>
            <select
              value={carreraFiltro}
              onChange={(e) => setCarreraFiltro(e.target.value)}
            >
              <option value="">Todas las Carreras</option>
              {carreras.map(carrera => (
                <option key={carrera} value={carrera}>{carrera}</option>
              ))}
            </select>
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
          <div className="stat-icon-reporte">🎓</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{alumnos.length}</div>
            <div className="stat-label-reporte">Total Alumnos</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">📚</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{Object.keys(alumnosPorCarrera).length}</div>
            <div className="stat-label-reporte">Carreras Diferentes</div>
          </div>
        </div>
      </div>

      {/* Botón Exportar */}
      <div className="export-buttons">
        <button
          onClick={exportarExcel}
          disabled={loading || alumnos.length === 0}
          className="btn-export-excel"
        >
          <Download size={18} />
          <span>Exportar Lista (CSV)</span>
        </button>
      </div>

      {/* Lista agrupada por carrera */}
      <div className="reporte-table-card">
        {loading ? (
          <div className="loading-state-reporte">
            <p>Cargando alumnos...</p>
          </div>
        ) : alumnos.length === 0 ? (
          <div className="empty-state-reporte">
            <Users size={48} />
            <p>No se encontraron alumnos registrados</p>
          </div>
        ) : (
          <div style={{ padding: '24px' }}>
            {Object.entries(alumnosPorCarrera)
              .sort(([carreraA], [carreraB]) => carreraA.localeCompare(carreraB))
              .map(([carrera, alumnosCarrera]) => (
              <div key={carrera} style={{ marginBottom: '40px' }}>
                <h2 style={{ 
                  color: '#000000', 
                  fontWeight: 700, 
                  fontSize: '20px', 
                  marginBottom: '16px',
                  padding: '12px 20px',
                  background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                  borderLeft: '4px solid #667eea',
                  borderRadius: '8px'
                }}>
                  🎓 {carrera} ({alumnosCarrera.length} {alumnosCarrera.length === 1 ? 'alumno' : 'alumnos'})
                </h2>
                
                <div className="reporte-table-wrapper" style={{ maxHeight: '500px' }}>
                  <table className="reporte-table">
                    <thead>
                      <tr>
                        <th>NOMBRE</th>
                        <th>MATRÍCULA</th>
                        <th>SEMESTRE</th>
                        <th>EMAIL</th>
                        <th>TELÉFONO</th>
                        <th>RFID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alumnosCarrera
                        .sort((a, b) => a.nombre.localeCompare(b.nombre))
                        .map(alumno => (
                        <tr key={alumno._id}>
                          <td><strong style={{ color: '#000000', fontWeight: 600 }}>{alumno.nombre}</strong></td>
                          <td><strong style={{ color: '#000000', fontWeight: 600 }}>{alumno.matricula}</strong></td>
                          <td style={{ color: '#000000', fontWeight: 500 }}>{alumno.semestre || '-'}</td>
                          <td style={{ color: '#000000', fontWeight: 500 }}>{alumno.email || '-'}</td>
                          <td style={{ color: '#000000', fontWeight: 500 }}>{alumno.telefono || '-'}</td>
                          <td>
                            <code className="rfid-code" style={{ 
                              color: '#000000', 
                              fontWeight: 600,
                              background: 'rgba(102, 126, 234, 0.1)',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: '1px solid rgba(102, 126, 234, 0.2)'
                            }}>
                              {alumno.rfid}
                            </code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
        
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
      </div>
    </div>
  );
};

export default ListaAlumnosCarrera;
