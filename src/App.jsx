// Importamos React - la librería principal para crear interfaces
import React, { useState, useEffect } from 'react'
// Importamos los componentes de React Router para la navegación entre páginas
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
// Importamos nuestro componente Layout que contiene el diseño general
import Layout from './layout/Layout'
// Importamos página de Login
import Login from './pages/Login'
// Importamos todas nuestras páginas del sistema
import PanelPrincipal from './pages/PanelPrincipal' // Dashboard
import RegistrarAlumno from './pages/RegistrarAlumno' // Alta de Alumno
import TablaAlumnos from './pages/TablaAlumnos'
import ConsultaAlumnos from './pages/ConsultaAlumnos'
import RegistrarMaestro from './pages/RegistrarMaestro' // Alta de Maestro
import TablaMaestros from './pages/TablaMaestros'
import RegistrarSalon from './pages/RegistrarSalon' // Alta de Salón
import ConsultaSalones from './pages/ConsultaSalones'
import ListaAlumnosCarrera from './pages/ListaAlumnosCarrera'
import ReporteAlumnos from './pages/ReporteAlumnos'
import ReporteMaestros from './pages/ReporteMaestros'
// Importamos páginas del módulo ESP32
import ConfigurarESP32 from './pages/ConfigurarESP32'
import MonitoreoRFID from './pages/MonitoreoRFID'
import ConsultaAsistencias from './pages/ConsultaAsistencias'
import Asistencias from './pages/Asistencias'
import ReporteAsistencias from './pages/ReporteAsistencias'
// Importamos nuestros estilos CSS principales
import './App.css'

// Componente de protección de rutas
const ProtectedRoute = ({ children }) => {
  const usuario = sessionStorage.getItem('usuario');
  
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Componente principal de nuestra aplicación
// Es como el "cerebro" que controla toda la aplicación
function App() {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    // Verificar si hay usuario en sessionStorage al cargar
    const usuarioGuardado = sessionStorage.getItem('usuario');
    if (usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
    }
  }, []);

  const handleLogin = (usuarioData) => {
    setUsuario(usuarioData);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <Router>
      <Routes>
        {/* Ruta de Login (sin protección) */}
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        
        {/* Ruta standalone para módulo de asistencias (sin protección) */}
        <Route path="/asistencias" element={<Asistencias />} />
        
        {/* Todas las demás rutas protegidas con Layout */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout usuario={usuario} onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={<PanelPrincipal />} />
                  <Route path="/registrar-alumno" element={<RegistrarAlumno />} />
                  <Route path="/tabla-alumnos" element={<TablaAlumnos />} />
                  <Route path="/consulta-alumnos" element={<ConsultaAlumnos />} />
                  <Route path="/registrar-maestro" element={<RegistrarMaestro />} />
                  <Route path="/tabla-maestros" element={<TablaMaestros />} />
                  <Route path="/registrar-salon" element={<RegistrarSalon />} />
                  <Route path="/consulta-salones" element={<ConsultaSalones />} />
                  <Route path="/lista-alumnos-carrera" element={<ListaAlumnosCarrera />} />
                  <Route path="/reporte-alumnos" element={<ReporteAlumnos />} />
                  <Route path="/reporte-maestros" element={<ReporteMaestros />} />
                  {/* Rutas ESP32 */}
                  <Route path="/configurar-esp32" element={<ConfigurarESP32 />} />
                  <Route path="/monitoreo-rfid" element={<MonitoreoRFID />} />
                  <Route path="/consulta-asistencias" element={<ConsultaAsistencias />} />
                  <Route path="/reporte-asistencias" element={<ReporteAsistencias />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

// Exportamos el componente para que pueda ser usado en otros archivos
export default App
