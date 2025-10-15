import React from 'react'
import { 
  Users, 
  GraduationCap, 
  Building, 
  Clock, 
  TrendingUp,
  Calendar,
  Wifi,
  Shield
} from 'lucide-react'
import './Dashboard.css'

const PanelPrincipal = () => {
  const estadisticas = [
    {
      titulo: 'Total Alumnos',
      valor: '0',
      icono: Users,
      color: '#667eea',
      tendencia: '0%'
    },
    {
      titulo: 'Total Maestros',
      valor: '0',
      icono: GraduationCap,
      color: '#764ba2',
      tendencia: '0%'
    },
    {
      titulo: 'Salones',
      valor: '0',
      icono: Building,
      color: '#f093fb',
      tendencia: '0'
    },
    {
      titulo: 'Accesos Hoy',
      valor: '0',
      icono: Clock,
      color: '#4facfe',
      tendencia: '0%'
    }
  ]

  const accesosRecientes = []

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
            {/* Verificamos si hay accesos recientes */}
            {accesosRecientes.length === 0 ? (
              // Si no hay accesos, mostramos un mensaje
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#718096'
              }}>
                <Clock size={48} style={{marginBottom: '16px'}} />
                <p>No hay accesos registrados</p>
                <p style={{fontSize: '14px'}}>Los accesos aparecerán aquí cuando se registren</p>
              </div>
            ) : (
              // Si hay accesos, los mostramos en una lista
              accesosRecientes.map((acceso, indice) => (
                <div key={indice} className="access-item">
                  {/* Avatar con iniciales del nombre */}
                  <div className="access-avatar">
                    {acceso.nombre.split(' ').map(n => n[0]).join('')}
                  </div>
                  {/* Información del acceso */}
                  <div className="access-info">
                    <h4>{acceso.nombre}</h4>
                    <p>{acceso.tipo} • {acceso.salon}</p>
                  </div>
                  {/* Acción y hora del acceso */}
                  <div className="access-action">
                    <span className={`action-badge ${acceso.accion.toLowerCase()}`}>
                      {acceso.accion}
                    </span>
                    <p className="access-time">{acceso.hora}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="dashboard-card">
          <h2>Acciones Rápidas</h2>
          <div className="quick-actions">
            {/* Botones para acceder rápidamente a funciones importantes */}
            <button className="quick-action-btn">
              <Users size={20} />
              <span>Registrar Alumno</span>
            </button>
            <button className="quick-action-btn">
              <GraduationCap size={20} />
              <span>Registrar Maestro</span>
            </button>
            <button className="quick-action-btn">
              <Building size={20} />
              <span>Registrar Salón</span>
            </button>
            <button className="quick-action-btn">
              <Clock size={20} />
              <span>Ver Reportes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Exportamos el componente para poder usarlo en otros archivos
export default PanelPrincipal
