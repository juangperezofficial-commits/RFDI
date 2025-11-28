import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import './Forms.css';
import '../styles/ESP32.css';

const MonitoreoRFID = () => {
  const [eventos, setEventos] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Conectar a Socket.IO
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('📡 Conectado a Socket.IO');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('📡 Desconectado de Socket.IO');
      setIsConnected(false);
    });

    newSocket.on('esp32_event', (data) => {
      console.log('Evento recibido:', data);
      agregarEvento(data);
    });

    // Obtener estadísticas
    cargarEstadisticas();
    const interval = setInterval(cargarEstadisticas, 10000); // Cada 10 segundos

    return () => {
      newSocket.close();
      clearInterval(interval);
    };
  }, []);

  const agregarEvento = (data) => {
    const nuevoEvento = {
      ...data,
      timestamp: new Date().toLocaleString(),
      id: Date.now()
    };

    setEventos(prev => [nuevoEvento, ...prev].slice(0, 20)); // Máximo 20 eventos

    // Si es asistencia registrada, recargar estadísticas
    if (data.event === 'asistencia_registrada') {
      cargarEstadisticas();
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/estadisticas');
      const data = await response.json();
      if (data.success) {
        setEstadisticas(data.estadisticas);
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const limpiarEventos = () => {
    setEventos([]);
  };

  const getEventIcon = (event) => {
    switch(event) {
      case 'rfid_scan': return '🏷️';
      case 'asistencia_registrada': return '✅';
      case 'rfid_not_found': return '❌';
      case 'status': return '📊';
      default: return '📡';
    }
  };

  const getEventColor = (event) => {
    switch(event) {
      case 'rfid_scan': return '#3498db';
      case 'asistencia_registrada': return '#2ecc71';
      case 'rfid_not_found': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  return (
    <div className="form-container">
      <div className="form-card" style={{ maxWidth: '1200px' }}>
        <div className="monitor-header">
          <h2>📡 Monitoreo RFID en Tiempo Real</h2>
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            <span>{isConnected ? 'En Línea' : 'Desconectado'}</span>
          </div>
        </div>

        {/* Estadísticas */}
        {estadisticas && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <div className="stat-value">{estadisticas.totalHoy}</div>
                <div className="stat-label">Total Hoy</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🎓</div>
              <div className="stat-content">
                <div className="stat-value">{estadisticas.alumnosHoy}</div>
                <div className="stat-label">Alumnos</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">👨‍🏫</div>
              <div className="stat-content">
                <div className="stat-value">{estadisticas.maestrosHoy}</div>
                <div className="stat-label">Maestros</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🏢</div>
              <div className="stat-content">
                <div className="stat-value">{estadisticas.dentroDelSistema}</div>
                <div className="stat-label">En el Edificio</div>
              </div>
            </div>
          </div>
        )}

        {/* Log de eventos */}
        <div className="eventos-section">
          <div className="eventos-header">
            <h3>📋 Registro de Eventos</h3>
            <button onClick={limpiarEventos} className="btn-secondary btn-sm">
              🗑️ Limpiar
            </button>
          </div>

          <div className="eventos-list">
            {eventos.length === 0 ? (
              <div className="empty-state">
                <p>⏳ Esperando eventos...</p>
                <small>Los eventos aparecerán aquí cuando se detecten tarjetas RFID</small>
              </div>
            ) : (
              eventos.map(evento => (
                <div 
                  key={evento.id} 
                  className="evento-item"
                  style={{ borderLeftColor: getEventColor(evento.event) }}
                >
                  <div className="evento-icon">
                    {getEventIcon(evento.event)}
                  </div>
                  <div className="evento-content">
                    {evento.event === 'rfid_scan' && (
                      <>
                        <div className="evento-title">Tarjeta Detectada</div>
                        <div className="evento-details">UID: {evento.uid}</div>
                      </>
                    )}
                    {evento.event === 'asistencia_registrada' && (
                      <>
                        <div className="evento-title">
                          Asistencia Registrada: {evento.data.nombre}
                        </div>
                        <div className="evento-details">
                          {evento.data.tipo === 'alumno' ? '🎓' : '👨‍🏫'} {evento.data.tipo.toUpperCase()} - 
                          {evento.data.accion === 'entrada' ? ' 🚪 ENTRADA' : ' 🚪 SALIDA'}
                        </div>
                      </>
                    )}
                    {evento.event === 'rfid_not_found' && (
                      <>
                        <div className="evento-title">Tarjeta No Registrada</div>
                        <div className="evento-details">UID: {evento.uid}</div>
                      </>
                    )}
                    {evento.event === 'status' && (
                      <>
                        <div className="evento-title">Estado del Sistema</div>
                        <div className="evento-details">{evento.message}</div>
                      </>
                    )}
                    <div className="evento-time">{evento.timestamp}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MonitoreoRFID;
