// Importamos React - la librería principal para crear interfaces
import React from 'react'
// Importamos los componentes de React Router para la navegación entre páginas
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
// Importamos nuestro componente Layout que contiene el diseño general
import Layout from './layout/Layout'
// Importamos todas nuestras páginas del sistema
import PanelPrincipal from './pages/PanelPrincipal' // Dashboard
import RegistrarAlumno from './pages/RegistrarAlumno' // Alta de Alumno
import TablaAlumnos from './pages/TablaAlumnos'
import ConsultaAlumnos from './pages/ConsultaAlumnos'
import RegistrarMaestro from './pages/RegistrarMaestro' // Alta de Maestro
import TablaMaestros from './pages/TablaMaestros'
import RegistrarSalon from './pages/RegistrarSalon' // Alta de Salón
import ConsultaSalones from './pages/ConsultaSalones'
import AccesoAlumnos from './pages/AccesoAlumnos' // Entrada/Salida Alumnos
import AccesoMaestros from './pages/AccesoMaestros' // Entrada/Salida Maestros
import ListaAlumnosCarrera from './pages/ListaAlumnosCarrera'
import ReporteAlumnos from './pages/ReporteAlumnos'
import ReporteMaestros from './pages/ReporteMaestros'
// Importamos nuestros estilos CSS principales
import './App.css'

// Componente principal de nuestra aplicación
// Es como el "cerebro" que controla toda la aplicación
function App() {
  return (
    // Router: Permite que nuestra aplicación tenga múltiples páginas
    <Router>
      {/* Layout: Envuelve toda nuestra app con el diseño común (header, sidebar, etc.) */}
      <Layout>
        {/* Routes: Define todas las rutas/páginas de nuestro sistema */}
        <Routes>
          {/* Cada Route conecta una URL con un componente/página específica */}
          <Route path="/" element={<PanelPrincipal />} />
          <Route path="/registrar-alumno" element={<RegistrarAlumno />} />
          <Route path="/tabla-alumnos" element={<TablaAlumnos />} />
          <Route path="/consulta-alumnos" element={<ConsultaAlumnos />} />
          <Route path="/registrar-maestro" element={<RegistrarMaestro />} />
          <Route path="/tabla-maestros" element={<TablaMaestros />} />
          <Route path="/registrar-salon" element={<RegistrarSalon />} />
          <Route path="/consulta-salones" element={<ConsultaSalones />} />
          <Route path="/acceso-alumnos" element={<AccesoAlumnos />} />
          <Route path="/acceso-maestros" element={<AccesoMaestros />} />
          <Route path="/lista-alumnos-carrera" element={<ListaAlumnosCarrera />} />
          <Route path="/reporte-alumnos" element={<ReporteAlumnos />} />
          <Route path="/reporte-maestros" element={<ReporteMaestros />} />
        </Routes>
      </Layout>
    </Router>
  )
}

// Exportamos el componente para que pueda ser usado en otros archivos
export default App
