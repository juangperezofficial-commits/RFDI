const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

// Conexión a MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sistema-rfid';
    await mongoose.connect(mongoURI);
    console.log(' Conectado a MongoDB exitosamente');
    console.log(` Base de datos: ${mongoose.connection.name}`);
  } catch (error) {
    console.error(' Error conectando a MongoDB:', error.message);
    console.error(' Asegúrate de tener MongoDB ejecutándose: mongod');
    process.exit(1);
  }
};

// Conectar a la base de datos
connectDB();

// Ruta de prueba
app.get('/api/test', (req, res) => {
  res.json({ 
    message: ' Backend funcionando correctamente!',
    database: 'MongoDB conectado',
    timestamp: new Date().toISOString()
  });
});

// Importar rutas
const authRoutes = require('./ruta/auth');
const alumnosRoutes = require('./ruta/alumnos');
const maestrosRoutes = require('./ruta/maestros');
const registrosRoutes = require('./ruta/registros');
const salonesRoutes = require('./ruta/salones');
const esp32Routes = require('./ruta/esp32');
const asistenciasRoutes = require('./ruta/asistencias');

// Usar rutas
app.use('/api/auth', authRoutes);
app.use('/api/alumnos', alumnosRoutes);
app.use('/api/maestros', maestrosRoutes);
app.use('/api/registros', registrosRoutes);
app.use('/api/salones', salonesRoutes);
app.use('/api/esp32', esp32Routes);
app.use('/api/asistencias', asistenciasRoutes);

// Socket.IO - Comunicación en tiempo real
const esp32Service = require('./services/esp32Service');

io.on('connection', (socket) => {
  console.log('🔌 Cliente conectado:', socket.id);
  
  // Listener de eventos ESP32
  const eventListener = (data) => {
    socket.emit('esp32_event', data);
  };
  
  esp32Service.addEventListener(eventListener);
  
  socket.on('disconnect', () => {
    console.log('🔌 Cliente desconectado:', socket.id);
    esp32Service.removeEventListener(eventListener);
  });
});

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(` Servidor corriendo en http://localhost:${PORT}`);
  console.log(` Panel de control: http://localhost:${PORT}/api/test`);
  console.log(` Socket.IO listo para conexiones en tiempo real`);
});
