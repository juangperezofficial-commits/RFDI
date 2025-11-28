import { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

const ESP32StatusIndicator = () => {
  const [estadoESP32, setEstadoESP32] = useState({
    conectado: false,
    mensaje: 'Verificando...',
    puerto: ''
  });

  useEffect(() => {
    verificarEstado();
    
    // Verificar cada 5 segundos
    const intervalo = setInterval(verificarEstado, 5000);
    
    return () => clearInterval(intervalo);
  }, []);

  const verificarEstado = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/status');
      const data = await response.json();
      
      setEstadoESP32({
        conectado: data.connected || data.isConnected || false,
        mensaje: (data.connected || data.isConnected) 
          ? `Conectado` 
          : 'Desconectado',
        puerto: data.port || ''
      });
    } catch (error) {
      setEstadoESP32({
        conectado: false,
        mensaje: 'Error de conexión',
        puerto: ''
      });
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 1000,
        background: estadoESP32.conectado ? 'linear-gradient(135deg, #48bb78, #38a169)' : 'linear-gradient(135deg, #f56565, #e53e3e)',
        color: 'white',
        padding: '12px 20px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        animation: estadoESP32.conectado ? 'none' : 'pulse 2s infinite'
      }}
      onClick={verificarEstado}
      title="Click para actualizar"
    >
      {estadoESP32.conectado ? (
        <Wifi size={20} style={{ animation: 'pulse 2s infinite' }} />
      ) : (
        <WifiOff size={20} />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <strong style={{ fontSize: '12px' }}>ESP32</strong>
        <span style={{ fontSize: '11px', opacity: 0.9 }}>
          {estadoESP32.mensaje}
          {estadoESP32.puerto && ` (${estadoESP32.puerto})`}
        </span>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }
      `}</style>
    </div>
  );
};

export default ESP32StatusIndicator;
