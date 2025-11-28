import { useState, useEffect } from 'react';
import './Forms.css';
import '../styles/ESP32.css';

const ConfigurarESP32 = () => {
  const [ports, setPorts] = useState([]);
  const [selectedPort, setSelectedPort] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [deviceInfo, setDeviceInfo] = useState({ lastCard: '', baudRate: 115200 });

  // Detectar puertos al cargar
  useEffect(() => {
    detectarPuertos();
    verificarEstado();
  }, []);

  const detectarPuertos = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/ports');
      const data = await response.json();
      if (data.success) {
        setPorts(data.ports);
        if (data.ports.length > 0) {
          setSelectedPort(data.ports[0].path);
        }
      }
    } catch (error) {
      mostrarMensaje('Error detectando puertos', 'error');
    }
  };

  const verificarEstado = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/status');
      const data = await response.json();
      setIsConnected(data.connected || data.isConnected || false);
      if (data.connected || data.isConnected) {
        setStatus(`Conectado en ${data.port}`);
        setDeviceInfo({
          lastCard: data.lastCard || 'Ninguna',
          baudRate: data.baudRate || 115200
        });
      }
    } catch (error) {
      console.error('Error verificando estado:', error);
    }
  };

  const conectar = async () => {
    if (!selectedPort) {
      mostrarMensaje('Selecciona un puerto', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/esp32/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ port: selectedPort, baudRate: 115200 })
      });

      const data = await response.json();
      if (data.success) {
        setIsConnected(true);
        setStatus(`Conectado en ${selectedPort}`);
        mostrarMensaje('ESP32 conectada exitosamente', 'success');
      } else {
        mostrarMensaje(data.message || 'Error al conectar', 'error');
      }
    } catch (error) {
      mostrarMensaje('Error conectando a ESP32', 'error');
    } finally {
      setLoading(false);
    }
  };

  const desconectar = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/esp32/disconnect', {
        method: 'POST'
      });

      const data = await response.json();
      if (data.success) {
        setIsConnected(false);
        setStatus('');
        mostrarMensaje('ESP32 desconectada', 'success');
      }
    } catch (error) {
      mostrarMensaje('Error desconectando', 'error');
    } finally {
      setLoading(false);
    }
  };

  const enviarComando = async (cmd) => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd })
      });

      const data = await response.json();
      if (data.success) {
        mostrarMensaje(`Comando ${cmd} enviado`, 'success');
      }
    } catch (error) {
      mostrarMensaje('Error enviando comando', 'error');
    }
  };

  const mostrarMensaje = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h2>⚙️ Configurar ESP32 + RFID RC522</h2>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="esp32-status">
          <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            <span style={{ color: '#000000', fontWeight: '600' }}>{isConnected ? '✅ Conectado' : '❌ Desconectado'}</span>
          </div>
          {status && <p className="status-text" style={{ color: '#000000', fontWeight: '500', fontSize: '16px' }}>{status}</p>}
        </div>

        {isConnected && (
          <div className="device-info" style={{
            background: '#f7fafc',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <h3 style={{ marginBottom: '16px', color: '#000000', fontWeight: '600' }}>📊 Información de Conexión Serial</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#000000' }}>🔌 Puerto:</strong>
                <span style={{ color: '#000000', fontWeight: '500' }}>{status.split('en ')[1] || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#000000' }}>⚡ Baud Rate:</strong>
                <span style={{ color: '#000000', fontWeight: '500' }}>{deviceInfo.baudRate} bps</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <strong style={{ color: '#000000' }}>🏷️ Última Tarjeta:</strong>
                <span style={{ color: '#000000', fontWeight: '500' }}>{deviceInfo.lastCard}</span>
              </div>
            </div>
          </div>
        )}

        {!isConnected ? (
          <div className="config-section">
            <h3>🔌 Conectar ESP32</h3>
            
            <div className="form-group">
              <label>Puerto COM:</label>
              <select 
                value={selectedPort} 
                onChange={(e) => setSelectedPort(e.target.value)}
                disabled={loading}
              >
                {ports.length === 0 && (
                  <option>No se detectaron puertos</option>
                )}
                {ports.map(port => (
                  <option key={port.path} value={port.path}>
                    {port.path} - {port.manufacturer}
                  </option>
                ))}
              </select>
            </div>

            <div className="button-group">
              <button 
                onClick={detectarPuertos}
                disabled={loading}
                className="btn-secondary"
              >
                🔄 Detectar Puertos
              </button>

              <button 
                onClick={conectar}
                disabled={loading || !selectedPort}
                className="btn-primary"
              >
                {loading ? 'Conectando...' : '✅ Conectar'}
              </button>
            </div>
          </div>
        ) : (
          <div className="config-section">
            <h3>🎮 Control y Pruebas</h3>
            
            <div className="button-group">
              <button 
                onClick={() => enviarComando('PING')}
                className="btn-secondary"
              >
                📡 PING
              </button>

              <button 
                onClick={() => enviarComando('STATUS')}
                className="btn-secondary"
              >
                📊 Estado
              </button>

              <button 
                onClick={() => enviarComando('RESET')}
                className="btn-secondary"
              >
                🔄 Reset
              </button>

              <button 
                onClick={verificarEstado}
                className="btn-secondary"
              >
                🔄 Actualizar Info
              </button>
            </div>

            <button 
              onClick={desconectar}
              disabled={loading}
              className="btn-danger"
              style={{ width: '100%', marginTop: '16px' }}
            >
              ❌ Desconectar
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ConfigurarESP32;
