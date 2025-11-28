const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const Alumno = require('../models/Alumno');
const Maestro = require('../models/Maestro');
const Registro = require('../models/Registro');

class ESP32Service {
  constructor() {
    this.port = null;
    this.parser = null;
    this.isConnected = false;
    this.eventListeners = [];
  }

  // Detectar puertos COM disponibles
  async detectPorts() {
    try {
      const ports = await SerialPort.list();
      return ports.map(port => ({
        path: port.path,
        manufacturer: port.manufacturer || 'Desconocido',
        productId: port.productId,
        vendorId: port.vendorId
      }));
    } catch (error) {
      console.error('Error detectando puertos:', error);
      return [];
    }
  }

  // Conectar a la ESP32
  async connect(portPath, baudRate = 115200) {
    try {
      if (this.isConnected) {
        await this.disconnect();
      }

      this.port = new SerialPort({
        path: portPath,
        baudRate: baudRate,
        autoOpen: false
      });

      await new Promise((resolve, reject) => {
        this.port.open((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\n' }));
      
      this.parser.on('data', (data) => this.handleData(data));
      
      this.port.on('error', (error) => {
        console.error('Error en puerto serial:', error);
        this.isConnected = false;
      });

      this.isConnected = true;
      console.log(`✅ Conectado a ESP32 en ${portPath}`);
      
      return { success: true, message: 'Conectado exitosamente' };
    } catch (error) {
      console.error('Error conectando a ESP32:', error);
      return { success: false, message: error.message };
    }
  }

  // Desconectar ESP32
  async disconnect() {
    if (this.port && this.port.isOpen) {
      await new Promise((resolve) => {
        this.port.close(resolve);
      });
      this.isConnected = false;
      console.log('❌ ESP32 desconectado');
    }
  }

  // Manejar datos recibidos de la ESP32
  async handleData(data) {
    try {
      const trimmedData = data.trim();
      if (!trimmedData) return;

      const jsonData = JSON.parse(trimmedData);
      
      console.log('📥 Datos recibidos:', jsonData);
      
      // Emitir evento a todos los listeners
      this.eventListeners.forEach(listener => listener(jsonData));

      // Si es una lectura RFID, registrar asistencia
      if (jsonData.event === 'rfid_scan') {
        await this.registrarAsistencia(jsonData.uid);
      }
    } catch (error) {
      console.error('Error procesando datos:', error);
    }
  }

  // Registrar asistencia automáticamente
  async registrarAsistencia(rfid) {
    try {
      console.log(`🔍 Buscando RFID: ${rfid}`);

      // Buscar en alumnos
      let usuario = await Alumno.findOne({ rfid: rfid.toUpperCase() });
      let tipo = 'alumno';

      // Si no es alumno, buscar en maestros
      if (!usuario) {
        usuario = await Maestro.findOne({ rfid: rfid.toUpperCase() });
        tipo = 'maestro';
      }

      if (!usuario) {
        console.log('❌ RFID no registrado en el sistema');
        this.eventListeners.forEach(listener => 
          listener({ 
            event: 'rfid_not_found', 
            uid: rfid,
            message: 'Tarjeta no registrada en el sistema'
          })
        );
        return null;
      }

      // Verificar última asistencia para determinar entrada/salida
      const ultimaAsistencia = await Registro.findOne({ rfid: rfid.toUpperCase() })
        .sort({ fecha: -1 })
        .limit(1);

      let accion = 'entrada';
      if (ultimaAsistencia) {
        const tiempoTranscurrido = Date.now() - ultimaAsistencia.fecha.getTime();
        // Si pasaron más de 5 minutos, es una nueva entrada/salida
        if (tiempoTranscurrido > 5 * 60 * 1000) {
          accion = ultimaAsistencia.accion === 'entrada' ? 'salida' : 'entrada';
        } else {
          // Ignorar lectura duplicada
          console.log('⚠️ Lectura duplicada ignorada');
          return ultimaAsistencia;
        }
      }

      // Crear registro de asistencia
      const nuevoRegistro = new Registro({
        rfid: rfid.toUpperCase(),
        tipo: tipo,
        nombre: usuario.nombre,
        accion: accion,
        fecha: new Date()
      });

      await nuevoRegistro.save();

      console.log(`✅ Asistencia registrada: ${usuario.nombre} - ${accion.toUpperCase()}`);

      // Emitir evento de asistencia registrada
      this.eventListeners.forEach(listener => 
        listener({ 
          event: 'asistencia_registrada',
          data: {
            nombre: usuario.nombre,
            tipo: tipo,
            accion: accion,
            fecha: nuevoRegistro.fecha,
            uid: rfid
          }
        })
      );

      return nuevoRegistro;
    } catch (error) {
      console.error('Error registrando asistencia:', error);
      return null;
    }
  }

  // Esperar lectura de tarjeta RFID con timeout
  async waitForCard(timeout = 30000) {
    if (!this.isConnected || !this.port) {
      throw new Error('ESP32 no conectada');
    }

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        this.parser.removeListener('data', dataHandler);
        resolve(null);
      }, timeout);

      const dataHandler = async (data) => {
        try {
          const trimmedData = data.trim();
          if (!trimmedData) return;

          const jsonData = JSON.parse(trimmedData);
          
          if (jsonData.event === 'rfid_scan' && jsonData.uid) {
            clearTimeout(timeoutId);
            this.parser.removeListener('data', dataHandler);
            
            // Buscar usuario
            const Alumno = require('../models/Alumno');
            const Maestro = require('../models/Maestro');
            
            let usuario = await Alumno.findOne({ rfid: jsonData.uid.toUpperCase() });
            let tipo = 'alumno';
            
            if (!usuario) {
              usuario = await Maestro.findOne({ rfid: jsonData.uid.toUpperCase() });
              tipo = 'maestro';
            }
            
            resolve({
              rfid: jsonData.uid.toUpperCase(),
              usuario: usuario ? {
                rfid: usuario.rfid,
                nombre: usuario.nombre,
                matricula: usuario.matricula,
                tipo,
                carrera: usuario.carrera || null,
                departamento: usuario.departamento || null
              } : null
            });
          }
        } catch (error) {
          console.error('Error procesando tarjeta:', error);
        }
      };

      this.parser.on('data', dataHandler);
    });
  }

  // Enviar comando a la ESP32
  async sendCommand(command) {
    if (!this.isConnected || !this.port) {
      return { success: false, message: 'ESP32 no conectada' };
    }

    return new Promise((resolve, reject) => {
      this.port.write(command + '\n', (error) => {
        if (error) {
          reject({ success: false, message: error.message });
        } else {
          resolve({ success: true, message: 'Comando enviado' });
        }
      });
    });
  }

  // Agregar listener de eventos
  addEventListener(listener) {
    this.eventListeners.push(listener);
  }

  // Remover listener
  removeEventListener(listener) {
    this.eventListeners = this.eventListeners.filter(l => l !== listener);
  }

  // Estado de la conexión
  getStatus() {
    return {
      isConnected: this.isConnected,
      port: this.port ? this.port.path : null
    };
  }
}

// Instancia singleton
const esp32Service = new ESP32Service();

module.exports = esp32Service;
