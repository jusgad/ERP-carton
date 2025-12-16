# ERP Cajas de Cartón - Proyecto Completo

## Resumen del Proyecto

Frontend completo para un sistema ERP especializado en la fabricación de cajas de cartón corrugado.

### Stack Tecnológico

- **Framework**: React 18.3
- **Build Tool**: Vite 5.2
- **Estilos**: TailwindCSS 3.4
- **Router**: React Router DOM 6.22
- **HTTP Client**: Axios 1.6
- **Estado Global**: Zustand 4.5
- **Gráficos**: Recharts 2.12
- **Iconos**: Lucide React 0.363
- **Notificaciones**: React Hot Toast 2.4
- **Utilidades**: date-fns, clsx

## Estructura del Proyecto

```
frontend/
├── public/                      # Archivos estáticos
├── src/
│   ├── api/                    # Configuración de API
│   │   └── axios.js           # Cliente Axios + endpoints
│   │
│   ├── components/
│   │   ├── layout/            # Componentes de estructura
│   │   │   ├── Sidebar.jsx   # Navegación lateral
│   │   │   ├── Header.jsx    # Encabezado
│   │   │   └── Layout.jsx    # Wrapper principal
│   │   │
│   │   ├── common/            # Componentes reutilizables
│   │   │   ├── Button.jsx    # Botones con variantes
│   │   │   ├── Card.jsx      # Contenedor de contenido
│   │   │   ├── Table.jsx     # Tabla con ordenamiento
│   │   │   ├── Modal.jsx     # Diálogos modales
│   │   │   ├── Badge.jsx     # Etiquetas de estado
│   │   │   └── Input.jsx     # Campos de formulario
│   │   │
│   │   └── charts/            # Gráficos
│   │       ├── LineChart.jsx # Gráfico de líneas
│   │       └── BarChart.jsx  # Gráfico de barras
│   │
│   ├── pages/                 # Páginas principales
│   │   ├── Dashboard.jsx     # Panel principal
│   │   ├── Login.jsx         # Autenticación
│   │   ├── productos/        # Módulo productos
│   │   │   └── Productos.jsx
│   │   ├── inventario/       # Módulo inventario
│   │   │   └── Inventario.jsx
│   │   ├── produccion/       # Módulo producción
│   │   │   └── Produccion.jsx
│   │   └── clientes/         # Módulo clientes
│   │       └── Clientes.jsx
│   │
│   ├── hooks/                 # Custom hooks
│   │   └── useFetch.js       # Hook para API calls
│   │
│   ├── context/               # Estado global
│   │   └── useStore.js       # Zustand stores
│   │
│   ├── utils/                 # Utilidades
│   │   ├── formatters.js     # Formateo de datos
│   │   ├── validators.js     # Validaciones
│   │   └── constants.js      # Constantes globales
│   │
│   ├── App.jsx                # Componente raíz
│   ├── main.jsx               # Punto de entrada
│   └── index.css              # Estilos globales
│
├── .eslintrc.cjs              # ESLint config
├── .gitignore                 # Git ignore
├── .env.example               # Variables de entorno ejemplo
├── tailwind.config.js         # TailwindCSS config
├── postcss.config.js          # PostCSS config
├── vite.config.js             # Vite config
├── package.json               # Dependencias
├── README.md                  # Documentación principal
├── QUICKSTART.md              # Guía rápida
└── COMPONENTS.md              # Documentación de componentes
```

## Módulos Implementados

### 1. Dashboard
**Archivo**: `src/pages/Dashboard.jsx`

**Funcionalidades**:
- Cards con métricas clave (órdenes, producción, inventario)
- Gráfico de órdenes por estado (BarChart)
- Gráfico de consumo de materias primas (BarChart)
- Lista de órdenes prioritarias
- Alertas de inventario bajo
- Integración con APIs de estadísticas

**APIs utilizadas**:
- `produccionAPI.getEstadisticas()`
- `produccionAPI.getOrdenes()`
- `inventarioAPI.getBajoStock()`

---

### 2. Productos
**Archivo**: `src/pages/productos/Productos.jsx`

**Funcionalidades**:
- Tabs para materias primas y estructuras
- Tabla interactiva con filtros y búsqueda
- Modal para crear/editar productos
- Visualización de gramaje, costos y dimensiones
- Badges de estado (activo/inactivo)

**Columnas - Materias Primas**:
- Código, Nombre, Tipo, Gramaje, Ancho, Costo, Estado

**Columnas - Estructuras**:
- Código, Nombre, Descripción, Capas, Gramaje Total, Costo/m², Estado

**APIs utilizadas**:
- `productosAPI.getMateriasPrimas()`
- `productosAPI.getEstructuras()`

---

### 3. Inventario
**Archivo**: `src/pages/inventario/Inventario.jsx`

**Funcionalidades**:
- Stats cards (total, stock bajo, bloqueados, valor total)
- Tabla con indicadores visuales de nivel de stock
- Filtros: Todos, Stock Bajo, Bloqueados
- Modal para registrar entradas
- Sistema de alertas por colores
- Cálculo automático de stock level

**Indicadores de Stock**:
- **Vacío**: 0 kg (rojo)
- **Bajo**: <= stock mínimo (amarillo)
- **Medio**: <= stock mínimo * 2 (azul)
- **Alto**: > stock mínimo * 2 (verde)

**APIs utilizadas**:
- `inventarioAPI.getAll()`
- `inventarioAPI.registrarEntrada()`
- `inventarioAPI.getBajoStock()`

---

### 4. Producción
**Archivo**: `src/pages/produccion/Produccion.jsx`

**Funcionalidades**:
- Stats cards por estado (pendiente, en proceso, completado)
- Tabla con acciones por estado
- Modal detallado de orden con timeline
- Botones de acción: Iniciar, Finalizar
- Badges de estado y prioridad
- Validación de fechas urgentes
- Visualización de costos desglosados

**Estados de Orden**:
- Cotización (gris)
- Pendiente (amarillo)
- En Proceso (azul)
- Completado (verde)
- Cancelado (rojo)

**Prioridades**:
- Baja (gris)
- Media (amarillo)
- Alta (rojo)

**APIs utilizadas**:
- `produccionAPI.getOrdenes()`
- `produccionAPI.iniciarProduccion()`
- `produccionAPI.finalizarProduccion()`

---

### 5. Clientes
**Archivo**: `src/pages/clientes/Clientes.jsx`

**Funcionalidades**:
- Stats cards (total, clientes, proveedores, activos)
- Tabla con información de contacto completa
- Modal para crear/editar con formulario completo
- Filtros por tipo (cliente/proveedor)
- Radio buttons para selección de tipo
- Iconos diferenciados por tipo

**Campos del Formulario**:
- Tipo (Cliente/Proveedor)
- Nombre, Razón Social
- RFC/NIT, Teléfono
- Email, Ciudad
- Dirección completa

**APIs utilizadas**:
- `clientesAPI.getAll()`
- `clientesAPI.create()`
- `clientesAPI.update()`

---

### 6. Login
**Archivo**: `src/pages/Login.jsx`

**Funcionalidades**:
- Diseño moderno con gradiente
- Formulario de autenticación
- Checkbox "Recordarme"
- Link "Olvidó contraseña"
- Credenciales de prueba visibles
- Integración con Zustand auth store
- Redirección automática

**Credenciales Demo**:
- Usuario: `admin`
- Contraseña: `admin123`

---

## Componentes Reutilizables

### Button
**Variantes**: primary, secondary, outline, danger, success, ghost
**Tamaños**: sm, md, lg
**Props especiales**: icon, loading, disabled

### Card
**Props**: title, subtitle, padding, hover, actions
**Uso**: Contenedor principal de contenido

### Table
**Features**:
- Ordenamiento por columnas
- Custom render por celda
- Loading state
- Click en filas
- Responsive

### Modal
**Tamaños**: sm, md, lg, xl
**Features**: Footer personalizable, backdrop, animaciones

### Badge
**Variantes**: default, primary, success, warning, danger, info
**Tamaños**: sm, md, lg

### Input
**Features**:
- Label y helper text
- Iconos izquierdos
- Validación visual
- Estados disabled/error
- Asterisco en required

---

## Integración con Backend

### Configuración Axios
**Archivo**: `src/api/axios.js`

**Features**:
- Base URL: `http://localhost:8000/api`
- Interceptor de request (JWT)
- Interceptor de response (refresh token)
- Manejo automático de errores 401

### Endpoints Implementados

**Autenticación**:
- `POST /token/` - Login
- `POST /token/refresh/` - Refresh token

**Productos**:
- `GET /productos/materias-primas/`
- `GET /productos/estructuras/`
- `POST /productos/estructuras/`

**Inventario**:
- `GET /inventario/`
- `POST /inventario/entradas/`
- `GET /inventario/bajo-stock/`
- `GET /inventario/movimientos/`

**Producción**:
- `GET /produccion/ordenes/`
- `GET /produccion/ordenes/:id/`
- `POST /produccion/ordenes/`
- `POST /produccion/ordenes/:id/iniciar/`
- `POST /produccion/ordenes/:id/finalizar/`
- `GET /produccion/estadisticas/`

**Clientes**:
- `GET /clientes/`
- `GET /clientes/:id/`
- `POST /clientes/`
- `PUT /clientes/:id/`
- `GET /clientes/:id/historial/`

---

## Estado Global (Zustand)

### useAuthStore
**Estado**:
- `user` - Información del usuario
- `token` - JWT access token
- `isAuthenticated` - Boolean

**Acciones**:
- `login(credentials)` - Autenticar usuario
- `logout()` - Cerrar sesión

### useNotificationStore
**Estado**:
- `notifications` - Array de notificaciones

**Acciones**:
- `addNotification(notification)` - Agregar notificación
- `removeNotification(id)` - Remover notificación

---

## Utilidades

### Formatters (`utils/formatters.js`)

```javascript
// Moneda
formatCurrency(1500) // "$1,500.00"

// Números
formatNumber(1234.56, 2) // "1,234.56"

// Fechas
formatDate("2025-12-16") // "16/12/2025"
formatDateTime("2025-12-16T14:30") // "16/12/2025 14:30"

// Estados
getStatusColor("completado") // "success"
getStatusLabel("en_proceso") // "En Proceso"

// Prioridades
getPriorityColor("alta") // "danger"
getPriorityLabel("media") // "Media"

// Stock
getStockLevel(50, 100) // { level: 'low', color: 'warning', ... }
```

### Validators (`utils/validators.js`)

```javascript
validateEmail("test@test.com") // true/false
validateRFC("XAXX010101000") // true/false
validatePhone("5551234567") // true/false
validateRequired(value) // true/false
validateNumber(50, 0, 100) // true/false
validatePositive(10) // true/false
validateDate("2025-12-16") // true/false
validateFutureDate("2025-12-20") // true/false
```

### Constants (`utils/constants.js`)

Constantes para estados, prioridades, roles, etc.

---

## Tema y Diseño

### Paleta de Colores

**Primary (Azul)**:
- 50: #eff6ff
- 500: #3b82f6 (principal)
- 600: #2563eb
- 900: #1e3a8a

**Secondary (Grises)**:
- 50: #f8fafc
- 500: #64748b
- 900: #0f172a

**Estados**:
- Success: #10b981 (verde)
- Warning: #f59e0b (amarillo)
- Danger: #ef4444 (rojo)
- Info: #3b82f6 (azul)

### Tipografía

**Font**: Inter (Google Fonts)
**Pesos**: 300, 400, 500, 600, 700

### Espaciado

Sistema de espaciado basado en múltiplos de 4px (0.25rem).

### Animaciones

- **fade-in**: Opacidad 0 → 1 (0.3s)
- **slide-in**: TranslateY -10px → 0 (0.3s)
- **card-hover**: Transform + Shadow
- **loading-spinner**: Rotación 360° continua

---

## Responsive Design

### Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Características Responsive

- Sidebar colapsable
- Tablas con scroll horizontal
- Grid adaptativo (1/2/3/4 columnas)
- Touch targets 44x44px mínimo
- Fuentes escalables

---

## Características Avanzadas

### Autenticación JWT

1. Login guarda token en localStorage
2. Axios interceptor agrega token a requests
3. Refresh automático de tokens expirados
4. Redirect automático si no autenticado
5. Protected routes con componente wrapper

### Notificaciones

Usando react-hot-toast:
- Position: top-right
- Duration: 4s
- Animaciones suaves
- Iconos por tipo

### Loading States

- Skeletons en tablas
- Spinners en botones
- Loading states en cards
- Feedback visual inmediato

### Validación de Formularios

- Validación en tiempo real
- Mensajes de error claros
- Campos requeridos marcados
- Prevención de envíos duplicados

---

## Scripts de NPM

```bash
# Desarrollo
npm run dev              # Puerto 3000

# Producción
npm run build            # Output en /dist
npm run preview          # Preview de build

# Calidad
npm run lint             # ESLint check
```

---

## Instalación y Uso

### 1. Instalar dependencias

```bash
cd /home/vboxuser/Documents/erp-cajas-carton/frontend
npm install
```

### 2. Iniciar desarrollo

```bash
npm run dev
```

### 3. Acceder

- **URL**: http://localhost:3000
- **Usuario**: admin
- **Contraseña**: admin123

### 4. Backend debe estar corriendo

```bash
# En otra terminal
cd /home/vboxuser/Documents/erp-cajas-carton/backend
python manage.py runserver
```

---

## Archivos de Documentación

- **README.md**: Documentación completa del proyecto
- **QUICKSTART.md**: Guía rápida de inicio
- **COMPONENTS.md**: Documentación de componentes
- **PROYECTO_COMPLETO.md**: Este archivo (resumen ejecutivo)

---

## Próximas Mejoras Sugeridas

### Funcionalidad
- [ ] Dark mode completo
- [ ] Exportación a Excel/PDF
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] Búsqueda global avanzada
- [ ] Historial de cambios (audit log)

### UX/UI
- [ ] Skeleton loaders en lugar de spinners
- [ ] Drag & drop en tablas
- [ ] Keyboard shortcuts
- [ ] Tooltips informativos
- [ ] Tour guiado para nuevos usuarios

### Técnico
- [ ] Tests unitarios (Jest + React Testing Library)
- [ ] Tests E2E (Playwright/Cypress)
- [ ] PWA (Service Workers)
- [ ] Optimización de bundle
- [ ] Lazy loading de módulos
- [ ] Multi-idioma (i18n)

### Reportes
- [ ] Dashboard analytics avanzado
- [ ] Reportes personalizables
- [ ] Exportación programada
- [ ] Gráficos interactivos avanzados

---

## Contacto y Soporte

Para dudas o problemas, revisar:
1. README.md
2. QUICKSTART.md
3. COMPONENTS.md

---

**Desarrollado con**: React + Vite + TailwindCSS  
**Versión**: 1.0.0  
**Fecha**: Diciembre 2025  
**Licencia**: Privado y Confidencial
