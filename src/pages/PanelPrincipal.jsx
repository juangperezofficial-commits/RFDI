import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  GraduationCap, 
  Building, 
  Clock, 
  TrendingUp,
  Calendar,
  Wifi,
  Shield,
  UserCheck,
  DoorOpen
} from 'lucide-react'
import './Dashboard.css'

const PanelPrincipal = () => {
  const navigate = useNavigate()
  const [estadisticas, setEstadisticas] = useState([
    {
      titulo: 'Total Alumnos',
      valor: '0',
      icono: Users,
      color: '#667eea',
      tendencia: '0'
    },
    {
      titulo: 'Total Maestros',
      valor: '0',
      icono: GraduationCap,
      color: '#764ba2',
      tendencia: '0'
    },
    {
      titulo: 'Salones',
      valor: '0',
      icono: Building,
      color: '#f093fb',
      tendencia: '0'
    },
    {
      titulo: 'Dentro del Edificio',
      valor: '0',
      icono: DoorOpen,
      color: '#4facfe',
      tendencia: '0'
    }
  ])
  const [estadisticasAsistencias, setEstadisticasAsistencias] = useState(null)
  const [accesosRecientes, setAccesosRecientes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarDatos()
    const interval = setInterval(cargarDatos, 30000) // Actualizar cada 30 segundos
    return () => clearInterval(interval)
  }, [])

  const cargarDatos = async () => {
    try {
      // Cargar estadísticas de asistencias
      const respAsistencias = await fetch('http://localhost:5000/api/asistencias/estadisticas')
      const dataAsistencias = await respAsistencias.json()
      
      if (dataAsistencias.success) {
        const stats = dataAsistencias.estadisticas
        setEstadisticasAsistencias(stats)
        
        // Cargar totales de alumnos y maestros
        const respAlumnos = await fetch('http://localhost:5000/api/alumnos')
        const dataAlumnos = await respAlumnos.json()
        
        const respMaestros = await fetch('http://localhost:5000/api/maestros')
        const dataMaestros = await respMaestros.json()
        
        const respSalones = await fetch('http://localhost:5000/api/salones')
        const dataSalones = await respSalones.json()
        
        setEstadisticas([
          {
            titulo: 'Total Alumnos',
            valor: dataAlumnos.length || '0',
            icono: Users,
            color: '#667eea',
            tendencia: `🎓 ${stats.alumnosHoy} hoy`
          },
          {
            titulo: 'Total Maestros',
            valor: dataMaestros.length || '0',
            icono: GraduationCap,
            color: '#764ba2',
            tendencia: `👨‍🏫 ${stats.maestrosHoy} hoy`
          },
          {
            titulo: 'Salones',
            valor: dataSalones.length || '0',
            icono: Building,
            color: '#f093fb',
            tendencia: `🏫 Activos`
          },
          {
            titulo: 'Dentro del Edificio',
            valor: stats.dentroDelEdificio || '0',
            icono: DoorOpen,
            color: '#4facfe',
            tendencia: `📊 ${stats.totalHoy} total hoy`
          }
        ])
      }
      
      // Cargar accesos recientes
      const respAccesos = await fetch('http://localhost:5000/api/asistencias?fecha=hoy')
      const dataAccesos = await respAccesos.json()
      
      if (dataAccesos.success) {
        setAccesosRecientes(dataAccesos.asistencias.slice(0, 5))
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Panel de Control</h1>
        <div className="date-info">
          <Calendar size={20} />
          <span>{new Date().toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</span>
        </div>
      </div>

      <div className="stats-grid">
        {estadisticas.map((estadistica, indice) => (
          <div key={indice} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${estadistica.color}20` }}>
              <estadistica.icono size={24} color={estadistica.color} />
            </div>
            <div className="stat-content">
              <h3>{estadistica.valor}</h3>
              <p>{estadistica.titulo}</p>
              <div className="stat-trend">
                <TrendingUp size={14} />
                <span>{estadistica.tendencia}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Contenido principal del panel */}
      <div className="dashboard-content">
        {/* Estado del Sistema */}
        <div className="dashboard-card">
          <h2>Estado del Sistema</h2>
          <div className="system-status">
            {/* Indicador de conexión ESP32 */}
            <div className="status-item">
              <div className="status-indicator online"></div>
              <Wifi size={20} />
              <span>ESP32 Conectado</span>
            </div>
            {/* Indicador de sistema NFC */}
            <div className="status-item">
              <div className="status-indicator online"></div>
              <Shield size={20} />
              <span>RFID Operativo</span>
            </div>
            {/* Indicador de base de datos */}
            <div className="status-item">
              <div className="status-indicator online"></div>
              <Clock size={20} />
              <span>Base de Datos</span>
            </div>
          </div>
        </div>

        {/* Sección de Accesos Recientes */}
        <div className="dashboard-card">
          <h2>Accesos Recientes</h2>
          <div className="recent-access">
            {loading ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#718096'
              }}>
                <Clock size={48} style={{marginBottom: '16px'}} />
                <p>Cargando datos...</p>
              </div>
            ) : accesosRecientes.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#718096'
              }}>
                <Clock size={48} style={{marginBottom: '16px'}} />
                <p>No hay accesos registrados hoy</p>
                <p style={{fontSize: '14px'}}>Los accesos aparecerán aquí cuando se registren</p>
              </div>
            ) : (
              accesosRecientes.map((acceso, indice) => {
                const horaEntrada = new Date(acceso.horaEntrada).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
                return (
                  <div key={indice} className="access-item">
                    <div className="access-avatar">
                      {acceso.nombre.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="access-info">
                      <h4>{acceso.nombre}</h4>
                      <p>{acceso.tipo === 'alumno' ? '🎓 Alumno' : '👨‍🏫 Maestro'} • {acceso.salonNombre}</p>
                    </div>
                    <div className="access-action">
                      <span className={`action-badge ${acceso.horaSalida ? 'salida' : 'entrada'}`}>
                        {acceso.horaSalida ? 'Salió' : 'Entrada'}
                      </span>
                      <p className="access-time">{horaEntrada}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="dashboard-card">
          <h2>Acciones Rápidas</h2>
          <div className="quick-actions">
            <button className="quick-action-btn" onClick={() => navigate('/registrar-alumno')}>
              <Users size={20} />
              <span>Registrar Alumno</span>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/registrar-maestro')}>
              <GraduationCap size={20} />
              <span>Registrar Maestro</span>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/registrar-salon')}>
              <Building size={20} />
              <span>Registrar Salón</span>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/asistencias')}>
              <UserCheck size={20} />
              <span>Asistencias</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Exportamos el componente para poder usarlo en otros archivos
export default PanelPrincipal
