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
  LogOut,
  BarChart3,
  FileText,
  UserPlus,
  Search,
  Table
} from 'lucide-react'
import './Layout.css'

const Layout = ({ children }) => {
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
      // Sección para control de acceso con RFID
      name: 'Control de Acceso',
      icon: LogIn,
      submenu: [
        { path: '/acceso-alumnos', name: 'Acceso de Alumnos', icon: LogIn },
        { path: '/acceso-maestros', name: 'Acceso de Maestros', icon: LogOut },
      ]
    },
    {
      // Sección para reportes y estadísticas
      name: 'Reportes y Listas',
      icon: BarChart3,
      submenu: [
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
          <div className="nfc-indicator">
            <div className="nfc-icon">RFID</div>
            <span>ESP32 Conectado</span>
          </div>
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
    </div>
  )
}

export default Layout