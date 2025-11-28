import { useState, useEffect, useRef } from 'react';
import { Wifi, WifiOff, CheckCircle, AlertCircle } from 'lucide-react';

const AsistenciasMonitor = () => {
  const [salones, setSalones] = useState([]);
  const [salonSeleccionado, setSalonSeleccionado] = useState('');
  const [estadoESP32, setEstadoESP32] = useState({ conectado: false });
  const [usuarioDetectado, setUsuarioDetectado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [accionSeleccionada, setAccionSeleccionada] = useState('entrada');
  const [ultimasLecturas, setUltimasLecturas] = useState([]);
  const [asistenciasHoy, setAsistenciasHoy] = useState([]);
  const lecturaEnProcesoRef = useRef(false);
  const loopActivoRef = useRef(false);
  const audioRef = useRef(null);

  useEffect(() => {
    cargarSalones();
    verificarEstadoESP32();
    const intervalo = setInterval(verificarEstadoESP32, 5000);
    return () => clearInterval(intervalo);
  }, []);

  // Cargar asistencias cuando se selecciona salón
  useEffect(() => {
    if (salonSeleccionado) {
      cargarAsistenciasHoy();
      const intervalo = setInterval(cargarAsistenciasHoy, 10000);
      return () => clearInterval(intervalo);
    }
  }, [salonSeleccionado]);

  // Lectura automática continua - Loop infinito
  useEffect(() => {
    if (salonSeleccionado && estadoESP32.conectado && !loopActivoRef.current) {
      loopActivoRef.current = true;
      iniciarLoopLectura();
    } else if ((!salonSeleccionado || !estadoESP32.conectado) && loopActivoRef.current) {
      loopActivoRef.current = false;
    }
  }, [salonSeleccionado, estadoESP32.conectado]);

  // Countdown - Auto-confirmar al llegar a 0
  useEffect(() => {
    if (mostrarModal && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && mostrarModal && usuarioDetectado) {
      // Auto-confirmar después de 3 segundos
      confirmarAsistencia();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarModal, countdown]);

  const verificarEstadoESP32 = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/esp32/status');
      const data = await response.json();
      setEstadoESP32({ conectado: data.connected || data.isConnected || false });
    } catch (error) {
      setEstadoESP32({ conectado: false });
    }
  };

  const cargarSalones = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/salones');
      const data = await response.json();
      setSalones(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const cargarAsistenciasHoy = async () => {
    if (!salonSeleccionado) return;
    try {
      const response = await fetch(`http://localhost:5000/api/asistencias/por-salon/${salonSeleccionado}`);
      const data = await response.json();
      if (data.success) {
        setAsistenciasHoy(data.asistencias || []);
      }
    } catch (error) {
      console.error('Error:', error);
      setAsistenciasHoy([]);
    }
  };

  // Loop continuo de lectura
  const iniciarLoopLectura = async () => {
    while (loopActivoRef.current) {
      // Si el modal está abierto, pausar el loop
      if (mostrarModal) {
        await new Promise(resolve => setTimeout(resolve, 500));
        continue;
      }
      
      await iniciarLecturaRFID();
      
      // Pequeño delay entre lecturas
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const iniciarLecturaRFID = async () => {
    if (lecturaEnProcesoRef.current || !loopActivoRef.current) return;
    lecturaEnProcesoRef.current = true;

    try {
      const response = await fetch('http://localhost:5000/api/esp32/wait-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeout: 30000 })
      });

      const data = await response.json();

      if (data.success && data.usuario) {
        reproducirSonido();
        
        // Determinar acción inteligente basada en última asistencia
        const ultimaAsistencia = asistenciasHoy.find(a => a.rfid === data.usuario.rfid);
        const accionInteligente = (!ultimaAsistencia || ultimaAsistencia.horaSalida) ? 'entrada' : 'salida';
        
        setUsuarioDetectado(data.usuario);
        setAccionSeleccionada(accionInteligente);
        setMostrarModal(true);
        setCountdown(3);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      lecturaEnProcesoRef.current = false;
    }
  };

  const confirmarAsistencia = async () => {
    if (!usuarioDetectado) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/asistencias/registrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfid: usuarioDetectado.rfid,
          salonId: salonSeleccionado,
          accion: accionSeleccionada
        })
      });

      const data = await response.json();

      if (data.success) {
        reproducirSonido();
        agregarLectura({
          nombre: usuarioDetectado.nombre,
          tipo: data.tipo,
          hora: new Date()
        });
        
        setMostrarModal(false);
        setUsuarioDetectado(null);
        setCountdown(3);
        
        setTimeout(() => cargarAsistenciasHoy(), 500);
      } else {
        alert(data.message || 'Error al registrar asistencia');
        cerrarModal();
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
      cerrarModal();
    }
  };
  
  const cambiarAccion = () => {
    setAccionSeleccionada(prev => prev === 'entrada' ? 'salida' : 'entrada');
    setCountdown(3); // Reiniciar countdown al cambiar
  };
  
  const cerrarModal = () => {
    setMostrarModal(false);
    setUsuarioDetectado(null);
    setCountdown(3);
  };

  const cancelarRegistro = () => {
    cerrarModal();
  };

  const agregarLectura = (lectura) => {
    setUltimasLecturas(prev => [lectura, ...prev].slice(0, 10));
  };

  const reproducirSonido = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log('Sonido no disponible'));
    }
  };

  const formatearHora = (fecha) => {
    return new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      padding: '30px',
      boxSizing: 'border-box',
      overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE=" preload="auto" />

      {/* Header */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0, fontSize: '32px', color: '#2d3748', fontWeight: '700', letterSpacing: '-0.5px' }}>
            📋 Pase de Lista
          </h1>
          
          <div style={{
            padding: '12px 24px',
            background: estadoESP32.conectado ? '#d4edda' : '#f8d7da',
            border: `2px solid ${estadoESP32.conectado ? '#28a745' : '#dc3545'}`,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            {estadoESP32.conectado ? <Wifi size={24} color="#28a745" /> : <WifiOff size={24} color="#dc3545" />}
            <strong style={{ fontSize: '15px', letterSpacing: '0.3px' }}>{estadoESP32.conectado ? '✅ ESP32 Conectado' : '❌ ESP32 Desconectado'}</strong>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', fontSize: '18px', color: '#2d3748', letterSpacing: '0.2px' }}>
            🏫 Selecciona el Salón:
          </label>
          <select
            value={salonSeleccionado}
            onChange={(e) => setSalonSeleccionado(e.target.value)}
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '18px',
              borderRadius: '12px',
              border: '2px solid #e2e8f0'
            }}
          >
            <option value="">-- Selecciona un salón --</option>
            {salones.map(salon => (
              <option key={salon._id} value={salon._id}>
                {salon.codigo} - {salon.nombre}
              </option>
            ))}
          </select>
        </div>

        {salonSeleccionado && estadoESP32.conectado && (
          <div style={{
            marginTop: '20px',
            padding: '16px',
            background: '#d4edda',
            border: '2px solid #28a745',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: '#28a745',
              animation: 'pulse 1.5s infinite'
            }} />
            <strong style={{ fontSize: '16px', letterSpacing: '0.3px' }}>🏷️ Sistema activo - Acerca las tarjetas RFID</strong>
          </div>
        )}
      </div>

      {/* Tabla de asistencias */}
      <div style={{
        flex: 1,
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', fontWeight: '700', color: '#2d3748', letterSpacing: '-0.3px' }}>📊 Asistencias del Día</h2>
        {!salonSeleccionado ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#a0aec0' }}>
            <p style={{ fontSize: '18px' }}>Selecciona un salón para ver asistencias</p>
          </div>
        ) : asistenciasHoy.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#a0aec0' }}>
            <p style={{ fontSize: '18px' }}>No hay registros de asistencia</p>
          </div>
        ) : (
          <div style={{ overflow: 'auto', flex: 1 }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '14px'
            }}>
              <thead>
                <tr style={{ background: '#667eea', color: 'white' }}>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Nombre</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Matrícula</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Tipo</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Carrera/Depto</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Salón</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Entrada</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Salida</th>
                  <th style={{ padding: '14px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {asistenciasHoy.map((asistencia, idx) => {
                  const tipo = asistencia.tipo || 'N/A';
                  const tipoCapitalizado = tipo.charAt(0).toUpperCase() + tipo.slice(1);
                  const carreraDepto = asistencia.carrera || asistencia.departamento || 'N/A';
                  const salon = asistencia.salonNombre || 'N/A';
                  const entrada = asistencia.horaEntrada ? formatearHora(asistencia.horaEntrada) : '-';
                  const salida = asistencia.horaSalida ? formatearHora(asistencia.horaSalida) : '-';
                  const estado = asistencia.horaSalida ? 'Completado' : 'En curso';
                  
                  return (
                    <tr key={asistencia._id || idx} style={{ background: idx % 2 === 0 ? '#f9fafb' : 'white' }}>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#000000', fontWeight: '500' }}>{asistencia.nombre || 'N/A'}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#000000', fontWeight: '500' }}>{asistencia.matricula || 'N/A'}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          background: tipo === 'alumno' ? '#dbeafe' : '#fef3c7',
                          color: tipo === 'alumno' ? '#1e40af' : '#92400e',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          {tipoCapitalizado}
                        </span>
                      </td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#000000', fontWeight: '500' }}>{carreraDepto}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#000000', fontWeight: '500' }}>{salon}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#059669', fontWeight: '600' }}>{entrada}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#dc2626', fontWeight: '600' }}>{salida}</td>
                      <td style={{ padding: '14px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          background: estado === 'Completado' ? '#d1fae5' : '#fef3c7',
                          color: estado === 'Completado' ? '#065f46' : '#92400e',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {estado}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de confirmación */}
      {mostrarModal && usuarioDetectado && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            maxWidth: '600px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '26px', color: '#000000', fontWeight: '700' }}>✅ {usuarioDetectado.nombre}</h2>
              <div style={{ fontSize: '16px', color: '#718096', marginBottom: '8px' }}>
                {usuarioDetectado.tipo === 'alumno' ? '🎓 Alumno' : '👨‍🏫 Maestro'} - {usuarioDetectado.matricula}
              </div>
              <div style={{ fontSize: '14px', color: '#718096' }}>
                {usuarioDetectado.carrera || usuarioDetectado.departamento}
              </div>
            </div>

            {/* Indicador de acción con countdown */}
            <div style={{
              background: accionSeleccionada === 'entrada' ? '#d1fae5' : '#fecaca',
              border: `3px solid ${accionSeleccionada === 'entrada' ? '#10b981' : '#ef4444'}`,
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: accionSeleccionada === 'entrada' ? '#065f46' : '#991b1b',
                marginBottom: '8px'
              }}>
                {accionSeleccionada === 'entrada' ? '🚪 REGISTRANDO ENTRADA' : '🚪 REGISTRANDO SALIDA'}
              </div>
              <div style={{
                fontSize: '48px',
                fontWeight: 'bold',
                color: accionSeleccionada === 'entrada' ? '#10b981' : '#ef4444',
                margin: '12px 0'
              }}>
                {countdown}
              </div>
              <div style={{
                fontSize: '14px',
                color: accionSeleccionada === 'entrada' ? '#065f46' : '#991b1b',
                fontWeight: '600'
              }}>
                Auto-confirmando en {countdown} segundo{countdown !== 1 ? 's' : ''}...
              </div>
            </div>


            {/* Botón principal grande */}
            <button
              onClick={confirmarAsistencia}
              style={{
                width: '100%',
                padding: '20px',
                borderRadius: '12px',
                border: 'none',
                background: accionSeleccionada === 'entrada' ? '#10b981' : '#ef4444',
                color: 'white',
                cursor: 'pointer',
                fontSize: '20px',
                fontWeight: '700',
                marginBottom: '12px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              ✅ Confirmar {accionSeleccionada === 'entrada' ? 'ENTRADA' : 'SALIDA'} Ahora
            </button>

            {/* Botones secundarios */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={cambiarAccion}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '10px',
                  border: '2px solid #cbd5e0',
                  background: 'white',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#4a5568'
                }}
              >
                🔄 Cambiar a {accionSeleccionada === 'entrada' ? 'SALIDA' : 'ENTRADA'}
              </button>
              <button
                onClick={cancelarRegistro}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '10px',
                  border: '2px solid #cbd5e0',
                  background: 'white',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#4a5568'
                }}
              >
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
            transform: scale(1);
          }
          50% { 
            opacity: 0.5; 
            transform: scale(1.1);
          }
        }
        
        @keyframes fadeIn {
          from { 
            opacity: 0; 
            transform: translateY(-10px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }
        
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
    </div>
  );
};

export default AsistenciasMonitor;
