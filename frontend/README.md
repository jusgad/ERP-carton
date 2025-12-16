# ERP Cajas de Cartón - Frontend

Sistema de gestión empresarial (ERP) especializado en la fabricación de cajas de cartón corrugado. Frontend moderno desarrollado con React, Vite y TailwindCSS.

## Características Principales

- **Dashboard Interactivo**: Visualización en tiempo real de métricas clave y KPIs
- **Gestión de Productos**: Control de materias primas y estructuras de cajas
- **Control de Inventario**: Seguimiento de stock con alertas automáticas
- **Órdenes de Producción**: Gestión completa del ciclo productivo
- **CRM**: Administración de clientes y proveedores
- **Autenticación JWT**: Sistema seguro de inicio de sesión
- **Responsive Design**: Optimizado para desktop, tablet y móvil
- **UI/UX Profesional**: Diseño moderno y fácil de usar

## Tecnologías Utilizadas

- **React 18** - Framework de UI
- **Vite** - Build tool ultra rápido
- **TailwindCSS** - Framework de estilos utility-first
- **React Router** - Navegación SPA
- **Axios** - Cliente HTTP para API
- **Zustand** - Gestión de estado global
- **Recharts** - Gráficos y visualizaciones
- **Lucide React** - Iconos modernos
- **React Hot Toast** - Notificaciones elegantes
- **date-fns** - Manejo de fechas

## Requisitos Previos

- Node.js >= 18.0.0
- npm o yarn
- Backend Django REST API corriendo en http://localhost:8000

## Instalación

1. **Clonar el repositorio y navegar a la carpeta frontend:**

```bash
cd /home/vboxuser/Documents/erp-cajas-carton/frontend
```

2. **Instalar dependencias:**

```bash
npm install
```

3. **Configurar variables de entorno (opcional):**

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL=http://localhost:8000/api
```

4. **Iniciar el servidor de desarrollo:**

```bash
npm run dev
```

El aplicativo estará disponible en: http://localhost:3000

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Vista previa de la build de producción
- `npm run lint` - Ejecuta el linter de código

## Estructura del Proyecto

```
frontend/
├── public/                  # Archivos estáticos
├── src/
│   ├── api/                # Configuración de Axios y API
│   │   └── axios.js
│   ├── components/         # Componentes reutilizables
│   │   ├── layout/        # Componentes de layout
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Layout.jsx
│   │   ├── common/        # Componentes comunes
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Table.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── Input.jsx
│   │   └── charts/        # Componentes de gráficos
│   │       ├── LineChart.jsx
│   │       └── BarChart.jsx
│   ├── pages/             # Páginas de la aplicación
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── productos/
│   │   │   └── Productos.jsx
│   │   ├── inventario/
│   │   │   └── Inventario.jsx
│   │   ├── produccion/
│   │   │   └── Produccion.jsx
│   │   └── clientes/
│   │       └── Clientes.jsx
│   ├── hooks/             # Custom hooks
│   │   └── useFetch.js
│   ├── context/           # Estado global
│   │   └── useStore.js
│   ├── utils/             # Utilidades
│   │   └── formatters.js
│   ├── App.jsx            # Componente principal
│   ├── main.jsx           # Punto de entrada
│   └── index.css          # Estilos globales
├── .eslintrc.cjs          # Configuración ESLint
├── tailwind.config.js     # Configuración Tailwind
├── vite.config.js         # Configuración Vite
└── package.json           # Dependencias
```

## Módulos del Sistema

### 1. Dashboard

- Métricas clave del negocio
- Gráficos de órdenes por estado
- Consumo de materias primas
- Órdenes prioritarias
- Alertas de inventario bajo

### 2. Productos

- **Materias Primas**: Gestión de papeles y materiales
- **Estructuras**: Configuración de capas de cartón
- Cálculo automático de costos
- Filtros y búsqueda avanzada

### 3. Inventario

- Control de stock en tiempo real
- Alertas de stock bajo/bloqueado
- Registro de entradas
- Historial de movimientos por lote
- Indicadores visuales de nivel de stock

### 4. Producción

- Gestión de órdenes de producción
- Cotizaciones con cálculo automático
- Estados: Pendiente, En Proceso, Completado
- Prioridades: Baja, Media, Alta
- Timeline de producción
- Validación de inventario disponible

### 5. Clientes y Proveedores

- Gestión de contactos
- Historial de órdenes por cliente
- Información de facturación
- Clasificación por tipo

## Autenticación

El sistema utiliza JWT (JSON Web Tokens) para autenticación:

1. Login en `/login`
2. Token almacenado en localStorage
3. Refresh automático de tokens
4. Redirección automática si no está autenticado

**Credenciales de prueba:**
- Usuario: `admin`
- Contraseña: `admin123`

## Componentes Reutilizables

### Button
```jsx
<Button variant="primary" size="md" icon={Plus}>
  Crear Nuevo
</Button>
```

### Card
```jsx
<Card title="Título" subtitle="Subtítulo">
  Contenido
</Card>
```

### Table
```jsx
<Table
  columns={columns}
  data={data}
  sortable
  onRowClick={handleClick}
/>
```

### Modal
```jsx
<Modal isOpen={show} onClose={close} title="Título">
  Contenido
</Modal>
```

### Badge
```jsx
<Badge variant="success">Activo</Badge>
```

### Input
```jsx
<Input
  label="Nombre"
  icon={User}
  placeholder="Ingrese nombre"
/>
```

## Integración con Backend

El frontend se conecta al backend Django REST API:

- **Base URL**: `http://localhost:8000/api`
- **Autenticación**: JWT Bearer Token
- **Endpoints principales**:
  - `/token/` - Login
  - `/productos/` - CRUD Productos
  - `/inventario/` - CRUD Inventario
  - `/produccion/ordenes/` - CRUD Órdenes
  - `/clientes/` - CRUD Clientes

## Temas y Personalización

### Colores Principales

El sistema usa una paleta de colores profesional definida en `tailwind.config.js`:

- **Primary**: Azul (#3b82f6)
- **Secondary**: Grises neutros
- **Success**: Verde (#10b981)
- **Warning**: Amarillo (#f59e0b)
- **Danger**: Rojo (#ef4444)

### Personalizar Temas

Editar `tailwind.config.js` para cambiar colores, fuentes, etc.

## Despliegue a Producción

1. **Build de producción:**

```bash
npm run build
```

2. **Los archivos compilados estarán en `/dist`**

3. **Servir con cualquier servidor web:**

```bash
npm run preview
```

O usar servicios como:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Nginx

## Optimizaciones Implementadas

- Code splitting automático
- Lazy loading de componentes
- Imágenes optimizadas
- Compresión de assets
- Tree shaking
- Minificación de CSS/JS
- Cache de API con interceptores

## Características Avanzadas

### Responsive Design

El sistema es completamente responsive:

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Animaciones

Animaciones sutiles usando TailwindCSS:

- Fade in
- Slide in
- Hover effects
- Smooth transitions

### Accesibilidad

- Navegación por teclado
- ARIA labels
- Contraste WCAG AA
- Focus indicators

## Solución de Problemas

### El frontend no se conecta al backend

Verificar:
1. Backend corriendo en http://localhost:8000
2. CORS configurado en Django
3. Proxy en `vite.config.js`

### Errores de dependencias

```bash
rm -rf node_modules package-lock.json
npm install
```

### Build falla

```bash
npm run lint
npm run build
```

## Próximas Mejoras

- [ ] Dark mode completo
- [ ] Reportes PDF
- [ ] Exportación a Excel
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] PWA (Progressive Web App)
- [ ] Multi-idioma (i18n)
- [ ] Tests unitarios y E2E

## Soporte

Para reportar bugs o sugerencias, crear un issue en el repositorio.

## Licencia

Este proyecto es privado y confidencial.

---

Desarrollado con React + Vite + TailwindCSS
