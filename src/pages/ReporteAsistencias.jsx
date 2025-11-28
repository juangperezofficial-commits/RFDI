import { useState, useEffect } from 'react';
import { FileText, Download, Calendar, Users, Filter, Search } from 'lucide-react';
import './Forms.css';
import './ReporteAsistencias.css';

const ReporteAsistencias = () => {
  const [asistencias, setAsistencias] = useState([]);
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filtros
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [salonFiltro, setSalonFiltro] = useState('');
  const [busqueda, setBusqueda] = useState('');
  
  // Paginación
  const [paginacion, setPaginacion] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0
  });
  
  // Estadísticas
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    alumnos: 0,
    maestros: 0,
    entradas: 0,
    salidas: 0
  });

  useEffect(() => {
    cargarSalones();
    // Establecer fecha de hoy por defecto
    const hoy = new Date().toISOString().split('T')[0];
    setFechaInicio(hoy);
    setFechaFin(hoy);
  }, []);

  useEffect(() => {
    if (fechaInicio || fechaFin) {
      cargarAsistencias();
    }
  }, [fechaInicio, fechaFin, tipoFiltro, salonFiltro, busqueda, paginacion.page, paginacion.limit]);

  const cargarSalones = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/salones');
      const data = await response.json();
      setSalones(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const cargarAsistencias = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (fechaInicio) params.append('fechaInicio', fechaInicio);
      if (fechaFin) params.append('fechaFin', fechaFin);
      if (tipoFiltro) params.append('tipo', tipoFiltro);
      if (salonFiltro) params.append('salon', salonFiltro);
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
      alert('Error al cargar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const calcularEstadisticas = (datos) => {
    const stats = {
      total: datos.length,
      alumnos: datos.filter(a => a.tipo === 'alumno').length,
      maestros: datos.filter(a => a.tipo === 'maestro').length,
      entradas: datos.filter(a => a.horaEntrada && !a.horaSalida).length,
      salidas: datos.filter(a => a.horaSalida).length
    };
    setEstadisticas(stats);
  };

  const exportarExcel = () => {
    if (asistencias.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    // Crear CSV
    const headers = ['Fecha', 'Nombre', 'Matrícula', 'Tipo', 'Carrera/Depto', 'Salón', 'Hora Entrada', 'Hora Salida', 'Duración (min)'];
    const rows = asistencias.map(a => [
      a.fecha,
      a.nombre,
      a.matricula,
      a.tipo === 'alumno' ? 'Alumno' : 'Maestro',
      a.carrera || a.departamento || '-',
      a.salonNombre,
      formatearHora(a.horaEntrada),
      a.horaSalida ? formatearHora(a.horaSalida) : 'Dentro',
      a.duracion || '-'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Crear BOM para UTF-8
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_asistencias_${fechaInicio}_${fechaFin}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportarPDF = () => {
    if (asistencias.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    const ventana = window.open('', '_blank');
    ventana.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Reporte de Asistencias - Sistema RFID</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 30px;
            background: white;
            color: #333;
          }
          
          /* Header Institucional */
          .header {
            border-bottom: 4px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          
          .header-left {
            flex: 1;
          }
          
          .institution-name {
            font-size: 22px;
            font-weight: 700;
            color: #1a1a1a;
            margin-bottom: 5px;
          }
          
          .department-name {
            font-size: 14px;
            color: #666;
            font-weight: 500;
          }
          
          .header-right {
            text-align: right;
          }
          
          .logo-placeholder {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 36px;
            color: white;
            font-weight: bold;
          }
          
          /* Título del Reporte */
          .report-title {
            text-align: center;
            margin: 30px 0;
          }
          
          .report-title h1 {
            font-size: 28px;
            color: #1a1a1a;
            font-weight: 700;
            margin-bottom: 10px;
          }
          
          .report-subtitle {
            font-size: 14px;
            color: #666;
            font-weight: 500;
          }
          
          /* Información del Reporte */
          .report-info {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin-bottom: 30px;
            border-radius: 0 8px 8px 0;
          }
          
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
          }
          
          .info-row:last-child {
            margin-bottom: 0;
          }
          
          .info-label {
            font-weight: 600;
            color: #1a1a1a;
          }
          
          .info-value {
            color: #666;
          }
          
          /* Estadísticas */
          .statistics {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 30px;
          }
          
          .stat-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          }
          
          .stat-number {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 5px;
          }
          
          .stat-label {
            font-size: 12px;
            opacity: 0.9;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          /* Tabla */
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          thead {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          
          th {
            padding: 14px 10px;
            text-align: left;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          td {
            padding: 12px 10px;
            border-bottom: 1px solid #e9ecef;
            font-size: 12px;
            color: #333;
          }
          
          tbody tr:hover {
            background-color: #f8f9fa;
          }
          
          tbody tr:nth-child(even) {
            background-color: #fafbfc;
          }
          
          .status-badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: 600;
            text-transform: uppercase;
          }
          
          .status-dentro {
            background: #d1fae5;
            color: #065f46;
          }
          
          .status-salio {
            background: #fee2e2;
            color: #991b1b;
          }
          
          /* Footer */
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e9ecef;
            text-align: center;
            font-size: 11px;
            color: #666;
          }
          
          .print-button {
            display: block;
            margin: 30px auto;
            padding: 15px 40px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: transform 0.2s;
          }
          
          .print-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 12px rgba(0,0,0,0.15);
          }
          
          @media print {
            body {
              padding: 20px;
            }
            
            .print-button {
              display: none;
            }
            
            .header {
              page-break-after: avoid;
            }
            
            table {
              page-break-inside: auto;
            }
            
            tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }
            
            thead {
              display: table-header-group;
            }
          }
          
          @page {
            margin: 1.5cm;
          }
        </style>
      </head>
      <body>
        <!-- Header Institucional -->
        <div class="header">
          <div class="header-left">
            <div class="institution-name">Sistema de Control de Acceso RFID</div>
            <div class="department-name">Departamento de Administración Escolar</div>
          </div>
          <div class="header-right">
            <div class="logo-placeholder">RFID</div>
          </div>
        </div>
        
        <!-- Título del Reporte -->
        <div class="report-title">
          <h1>📊 Reporte de Asistencias</h1>
          <div class="report-subtitle">Control de Acceso y Permanencia</div>
        </div>
        
        <!-- Información del Reporte -->
        <div class="report-info">
          <div class="info-row">
            <span class="info-label">📅 Período:</span>
            <span class="info-value">${new Date(fechaInicio).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })} - ${new Date(fechaFin).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">⏰ Fecha de Generación:</span>
            <span class="info-value">${new Date().toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">📄 Total de Registros:</span>
            <span class="info-value">${asistencias.length} registros</span>
          </div>
        </div>
        
        <!-- Estadísticas -->
        <div class="statistics">
          <div class="stat-card">
            <div class="stat-number">${estadisticas.total}</div>
            <div class="stat-label">Total Registros</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">${estadisticas.alumnos}</div>
            <div class="stat-label">Alumnos</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">${estadisticas.maestros}</div>
            <div class="stat-label">Maestros</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">${estadisticas.entradas}</div>
            <div class="stat-label">Dentro del Edificio</div>
          </div>
        </div>
        
        <!-- Tabla de Datos -->
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Nombre Completo</th>
              <th>Matrícula</th>
              <th>Tipo</th>
              <th>Carrera/Depto</th>
              <th>Salón</th>
              <th>Entrada</th>
              <th>Salida</th>
              <th>Duración</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${asistencias.map(a => `
              <tr>
                <td>${new Date(a.fecha).toLocaleDateString('es-MX')}</td>
                <td><strong>${a.nombre}</strong></td>
                <td>${a.matricula}</td>
                <td>${a.tipo === 'alumno' ? '🎓 Alumno' : '👨‍🏫 Maestro'}</td>
                <td>${a.carrera || a.departamento || '-'}</td>
                <td>${a.salonNombre}</td>
                <td>${formatearHora(a.horaEntrada)}</td>
                <td>${a.horaSalida ? formatearHora(a.horaSalida) : '-'}</td>
                <td>${a.duracion ? a.duracion + ' min' : '-'}</td>
                <td>
                  <span class="status-badge ${a.horaSalida ? 'status-salio' : 'status-dentro'}">
                    ${a.horaSalida ? 'Salió' : 'Dentro'}
                  </span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <!-- Botón de Imprimir -->
        <button onclick="window.print()" class="print-button">
          🖨️ Imprimir o Guardar como PDF
        </button>
      </body>
      </html>
    `);
    ventana.document.close();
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
          <h1><FileText size={28} /> Reporte de Asistencias</h1>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-card-reporte">
        <h3>
          <Filter size={20} /> Filtros
        </h3>
        
        <div className="filters-grid">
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
            <label>👤 Tipo</label>
            <select
              value={tipoFiltro}
              onChange={(e) => setTipoFiltro(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="alumno">Solo Alumnos</option>
              <option value="maestro">Solo Maestros</option>
            </select>
          </div>

          <div className="filter-field">
            <label>🚪 Salón</label>
            <select
              value={salonFiltro}
              onChange={(e) => setSalonFiltro(e.target.value)}
            >
              <option value="">Todos los Salones</option>
              {salones.map(salon => (
                <option key={salon._id} value={salon._id}>{salon.nombre}</option>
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
          <div className="stat-icon-reporte">📊</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.total}</div>
            <div className="stat-label-reporte">Total Registros</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">🎓</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.alumnos}</div>
            <div className="stat-label-reporte">Alumnos</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">👨‍🏫</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.maestros}</div>
            <div className="stat-label-reporte">Maestros</div>
          </div>
        </div>
        <div className="stat-card-reporte">
          <div className="stat-icon-reporte">🏢</div>
          <div className="stat-content-reporte">
            <div className="stat-value-reporte">{estadisticas.entradas}</div>
            <div className="stat-label-reporte">Dentro del Edificio</div>
          </div>
        </div>
      </div>

      {/* Botones de Exportación */}
      <div className="export-buttons">
        <button
          onClick={exportarExcel}
          disabled={loading || asistencias.length === 0}
          className="btn-export-excel"
        >
          <Download size={18} />
          <span>Exportar a Excel (CSV)</span>
        </button>

        <button
          onClick={exportarPDF}
          disabled={loading || asistencias.length === 0}
          className="btn-export-pdf"
        >
          <Download size={18} />
          <span>Exportar a PDF</span>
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
                <th>TIPO</th>
                <th>CARRERA/DEPTO</th>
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
                  <td colSpan="10" className="loading-state-reporte">
                    <p>Cargando datos...</p>
                  </td>
                </tr>
              ) : asistencias.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty-state-reporte">
                    <FileText size={48} />
                    <p>No se encontraron registros con los filtros seleccionados</p>
                  </td>
                </tr>
              ) : (
                asistencias.map(asistencia => (
                  <tr key={asistencia._id}>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{asistencia.fecha}</td>
                    <td><strong style={{ color: '#000000', fontWeight: 600 }}>{asistencia.nombre}</strong></td>
                    <td><strong style={{ color: '#000000', fontWeight: 600 }}>{asistencia.matricula}</strong></td>
                    <td>{asistencia.tipo === 'alumno' ? '🎓 Alumno' : '👨‍🏫 Maestro'}</td>
                    <td>{asistencia.carrera || asistencia.departamento || '-'}</td>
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
          <div className="pagination-container" style={{ marginTop: '20px', padding: '20px' }}>
            <div className="pagination-info">
              <span>Mostrando {((paginacion.page - 1) * paginacion.limit) + 1}-{Math.min(paginacion.page * paginacion.limit, paginacion.total)} de {paginacion.total} registros</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>Mostrar</span>
                <select 
                  value={paginacion.limit} 
                  onChange={(e) => cambiarLimite(e.target.value)}
                  style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <span>registros</span>
              </div>
            </div>

            <div className="pagination-controls">
              <button 
                className="pagination-btn"
                onClick={() => cambiarPagina(paginacion.page - 1)}
                disabled={paginacion.page === 1}
                style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #ccc', background: paginacion.page === 1 ? '#f5f5f5' : 'white', cursor: paginacion.page === 1 ? 'not-allowed' : 'pointer' }}
              >
                « Anterior
              </button>

              <div className="pagination-numbers" style={{ display: 'flex', gap: '4px' }}>
                {generarNumerosPagina().map((num, index) => (
                  num === '...' ? (
                    <div key={`ellipsis-${index}`} className="pagination-ellipsis" style={{ padding: '8px' }}>...</div>
                  ) : (
                    <button
                      key={num}
                      className={`pagination-number ${paginacion.page === num ? 'active' : ''}`}
                      onClick={() => cambiarPagina(num)}
                      style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc', background: paginacion.page === num ? '#667eea' : 'white', color: paginacion.page === num ? 'white' : 'black', cursor: 'pointer' }}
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
                style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #ccc', background: paginacion.page === paginacion.totalPages ? '#f5f5f5' : 'white', cursor: paginacion.page === paginacion.totalPages ? 'not-allowed' : 'pointer' }}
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

export default ReporteAsistencias;
