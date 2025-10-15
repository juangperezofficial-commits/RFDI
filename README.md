# Sistema Web de Control de Acceso con ESP32 y NFC

Un sistema moderno de control de acceso desarrollado con React + Vite que permite gestionar el acceso de alumnos y maestros mediante tarjetas NFC y hardware ESP32.

## 🚀 Características

### Módulos Principales
- **Alta de Alumno** - Registro de nuevos alumnos
- **Tabla de Alumnos** - Gestión completa de alumnos registrados  
- **Consulta de Alumnos** - Búsqueda avanzada de alumnos
- **Alta de Maestro** - Registro de profesores
- **Gestión de Salones** - Control de aulas y espacios
- **Control de Acceso** - Entrada y salida via NFC para alumnos y maestros
- **Reportes** - Listas exportables a Word y Excel por carrera y accesos

### Tecnologías
- ⚡ **Vite + React** - Framework moderno y rápido
- 🎨 **CSS3** - Diseño moderno con gradientes y animaciones
- 🧭 **React Router** - Navegación SPA
- 📱 **Responsive Design** - Compatible con móviles y tablets
- 🔒 **NFC Integration** - Listo para integrar con ESP32

## 📋 Requisitos Previos

- Node.js (versión 16 o superior)
- Git
- Terminal/Git Bash

## 🛠️ Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd sistema-control-acceso
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Ejecutar en modo desarrollo
```bash
npm run dev
```

El sistema estará disponible en: **http://localhost:3000**

## 📦 Scripts Disponibles

```bash
# Desarrollo (puerto 3000)
npm run dev

# Construcción para producción
npm run build

# Vista previa de producción
npm run preview

# Linter
npm run lint
```

## 🎯 Estructura del Proyecto

```
src/
├── components/         # Componentes reutilizables
├── pages/             # Páginas principales
│   ├── Dashboard.jsx      # Panel principal
│   ├── AltaAlumno.jsx     # Registro de alumnos
│   ├── TablaAlumnos.jsx   # Gestión de alumnos
│   ├── AltaMaestro.jsx    # Registro de maestros
│   ├── EntradaSalidaAlumnos.jsx  # Control NFC alumnos
│   └── ...
├── layout/            # Layout principal y navegación
├── assets/            # Recursos estáticos
└── App.jsx           # Configuración de rutas
```

## 🌟 Funcionalidades Destacadas

### Dashboard Intuitivo
- Estadísticas en tiempo real
- Estado de conexión ESP32/NFC
- Accesos recientes
- Acciones rápidas

### Gestión de Usuarios
- Formularios modernos con validación
- Lectura simulada de tarjetas NFC
- Tablas con filtros y búsqueda
- Estados visuales (activo/inactivo)

### Control de Acceso
- Interfaces listas para integración NFC
- Sistema preparado para ESP32
- Feedback visual sin datos
- Estructura para historial de accesos

### Diseño Moderno
- Glassmorphism UI
- Animaciones suaves
- Gradientes atractivos
- Totalmente responsive
- **Sin datos simulados** - Interfaces puras

⭐ **¡Sistema limpio y listo para usar en puerto 3000!** ⭐

## ⚠️ Estado Actual - Sin Datos

Este sistema está configurado **SIN DATOS DE PRUEBA**:

- ✅ Todas las interfaces están funcionales
- ✅ Formularios listos para capturar datos reales
- ✅ Tablas muestran mensajes "sin datos"
- ✅ Sistema preparado para base de datos
- ✅ Listo para integración con ESP32

Para comenzar a usar:
1. Registra alumnos en "Alta de Alumno"
2. Registra maestros en "Alta de Maestro"
3. Configura salones en "Alta de Salón"
4. Conecta tu ESP32 con NFC
5. ¡Disfruta del sistema completo!

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
