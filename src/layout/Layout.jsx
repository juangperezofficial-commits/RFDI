import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  GraduationCap, 
  Building, 
  LogIn,
  BarChart3,
  FileText,
  UserPlus,
  Search,
  Table,
  Settings,
  Activity,
  Clock,
  LogOut,
  User
} from 'lucide-react'
import ESP32StatusIndicator from '../components/ESP32StatusIndicator'
import './Layout.css'

const Layout = ({ children, usuario, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()

  // Menú de navegación principal - cada elemento es una sección del sistema
  const elementosMenu = [
    // Página principal del sistema
    { path: '/', name: 'Panel Principal', icon: Home },
    {
      // Sección para administrar alumnos
      name: 'Gestión de Alumnos',
      icon: Users,
      submenu: [
        { path: '/registrar-alumno', name: 'Registrar Alumno', icon: UserPlus },
        { path: '/tabla-alumnos', name: 'Tabla de Alumnos', icon: Table },
        { path: '/consulta-alumnos', name: 'Consulta de Alumnos', icon: Search },
      ]
    },
    {
      // Sección para administrar maestros
      name: 'Gestión de Maestros',
      icon: GraduationCap,
      submenu: [
        { path: '/registrar-maestro', name: 'Registrar Maestro', icon: UserPlus },
        { path: '/tabla-maestros', name: 'Tabla de Maestros', icon: Table },
      ]
    },
    {
      // Sección para administrar salones
      name: 'Gestión de Salones',
      icon: Building,
      submenu: [
        { path: '/registrar-salon', name: 'Registrar Salón', icon: UserPlus },
        { path: '/consulta-salones', name: 'Consulta de Salones', icon: Search },
      ]
    },
    {
      // Sección Control de Acceso y Asistencias con ESP32
      name: 'Control de Acceso',
      icon: LogIn,
      submenu: [
        { path: '/configurar-esp32', name: 'Configurar ESP32', icon: Settings },
        { path: '/monitoreo-rfid', name: 'Monitoreo en Tiempo Real', icon: Activity },
        { path: '/asistencias', name: 'Módulo de Asistencias', icon: Clock },
        { path: '/consulta-asistencias', name: 'Historial de Asistencias', icon: Clock },
      ]
    },
    {
      // Sección para reportes y estadísticas
      name: 'Reportes y Listas',
      icon: BarChart3,
      submenu: [
        { path: '/reporte-asistencias', name: 'Reporte de Asistencias', icon: FileText },
        { path: '/lista-alumnos-carrera', name: 'Lista por Carrera', icon: FileText },
        { path: '/reporte-alumnos', name: 'Reporte Alumnos', icon: FileText },
        { path: '/reporte-maestros', name: 'Reporte Maestros', icon: FileText },
      ]
    },
  ]

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const [openSubmenus, setOpenSubmenus] = useState({})

  // Abrir automáticamente el submenú que contiene la ruta activa
  React.useEffect(() => {
    const newOpenSubmenus = {}
    elementosMenu.forEach((elemento, indice) => {
      if (elemento.submenu) {
        const isActive = elemento.submenu.some(sub => sub.path === location.pathname)
        if (isActive) {
          newOpenSubmenus[indice] = true
        }
      }
    })
    setOpenSubmenus(prev => ({ ...prev, ...newOpenSubmenus }))
  }, [location.pathname])

  const toggleSubmenu = (index) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [index]: !prev[index]
    }))
  }

  return (
    <div className="layout">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <button className="menu-toggle" onClick={toggleSidebar}>
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="header-title">Sistema RFID</h1>
        </div>
        <div className="header-right">
          {usuario && (
            <>
              <div className="user-info">
                <User size={18} />
                <span>{usuario.nombre}</span>
              </div>
              <button className="logout-btn" onClick={onLogout} title="Cerrar Sesión">
                <LogOut size={20} />
                <span>Salir</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        {/* Menú de navegación lateral */}
        <nav className="sidebar-nav">
          {/* Recorremos cada elemento del menú */}
          {elementosMenu.map((elemento, indice) => (
            <div key={indice}>
              {/* Si el elemento tiene submenú, creamos un botón expandible */}
              {elemento.submenu ? (
                <div>
                  <button 
                    className="nav-item nav-button"
                    onClick={() => toggleSubmenu(indice)}
                  >
                    <elemento.icon size={20} />
                    {sidebarOpen && <span>{elemento.name}</span>}
                    {sidebarOpen && (
                      <span className={`arrow ${openSubmenus[indice] ? 'open' : ''}`}>▼</span>
                    )}
                  </button>
                  {/* Si el submenú está abierto, mostramos sus elementos */}
                  {openSubmenus[indice] && sidebarOpen && (
                    <div className="submenu">
                      {elemento.submenu.map((subElemento, subIndice) => (
                        <Link
                          key={subIndice}
                          to={subElemento.path}
                          className={`nav-item submenu-item ${location.pathname === subElemento.path ? 'active' : ''}`}
                          {...(subElemento.name === 'Módulo de Asistencias' && {
                            target: '_blank',
                            rel: 'noopener noreferrer'
                          })}
                        >
                          <subElemento.icon size={18} />
                          <span>{subElemento.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // Si no tiene submenú, es un enlace directo
                <Link
                  to={elemento.path}
                  className={`nav-item ${location.pathname === elemento.path ? 'active' : ''}`}
                  // Si es Control de Acceso, abrir en pestaña nueva
                  {...(elemento.name === 'Control de Acceso' && {
                    target: '_blank',
                    rel: 'noopener noreferrer'
                  })}
                >
                  <elemento.icon size={20} />
                  {sidebarOpen && <span>{elemento.name}</span>}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {children}
      </main>
      
      {/* Indicador global de ESP32 */}
      <ESP32StatusIndicator />
    </div>
  )
}

export default Layout