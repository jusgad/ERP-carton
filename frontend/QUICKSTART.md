# Guía Rápida - ERP Cajas de Cartón

## Inicio Rápido

### 1. Instalación (Primera vez)

```bash
# Navegar al directorio
cd /home/vboxuser/Documents/erp-cajas-carton/frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### 2. Acceder a la aplicación

- **URL**: http://localhost:3000
- **Usuario**: admin
- **Contraseña**: admin123

### 3. Asegurar que el backend esté corriendo

```bash
# En otra terminal
cd /home/vboxuser/Documents/erp-cajas-carton/backend
python manage.py runserver
```

## Comandos Esenciales

```bash
# Desarrollo
npm run dev              # Iniciar servidor de desarrollo

# Producción
npm run build            # Compilar para producción
npm run preview          # Vista previa de build

# Mantenimiento
npm run lint             # Revisar código
npm install              # Instalar/actualizar dependencias
```

## Estructura Rápida

```
src/
├── pages/               # Páginas principales
│   ├── Dashboard.jsx    # Panel principal
│   ├── Login.jsx        # Inicio de sesión
│   ├── productos/       # Módulo de productos
│   ├── inventario/      # Módulo de inventario
│   ├── produccion/      # Módulo de producción
│   └── clientes/        # Módulo de clientes
│
├── components/          # Componentes reutilizables
│   ├── layout/          # Layout (Sidebar, Header)
│   ├── common/          # Comunes (Button, Card, Table)
│   └── charts/          # Gráficos
│
├── api/                 # Configuración API
├── hooks/               # Custom hooks
├── context/             # Estado global
└── utils/               # Utilidades
```

## Flujo de Trabajo

### Crear un nuevo componente

```jsx
// src/components/common/MiComponente.jsx
const MiComponente = ({ prop1, prop2 }) => {
  return (
    <div className="bg-white p-4 rounded-lg">
      {/* Tu código aquí */}
    </div>
  )
}

export default MiComponente
```

### Crear una nueva página

```jsx
// src/pages/MiPagina.jsx
import Card from '../components/common/Card'
import Button from '../components/common/Button'

const MiPagina = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Mi Página</h1>
      <Card title="Contenido">
        {/* Tu contenido */}
      </Card>
    </div>
  )
}

export default MiPagina
```

### Agregar ruta en App.jsx

```jsx
import MiPagina from './pages/MiPagina'

// Dentro de <Route path="/" element={<Layout />}>
<Route path="mi-pagina" element={<MiPagina />} />
```

### Hacer peticiones API

```jsx
import { useEffect, useState } from 'react'
import { productosAPI } from '../api/axios'
import toast from 'react-hot-toast'

const MiComponente = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await productosAPI.getAll()
      setData(response.data)
    } catch (error) {
      toast.error('Error al cargar datos')
    } finally {
      setLoading(false)
    }
  }

  return <div>{/* Renderizar data */}</div>
}
```

## Componentes Principales

### Button

```jsx
<Button variant="primary" size="md" icon={Plus}>
  Nuevo
</Button>
```

Variants: `primary`, `secondary`, `outline`, `danger`, `success`, `ghost`

### Card

```jsx
<Card title="Título" subtitle="Subtítulo">
  Contenido
</Card>
```

### Table

```jsx
const columns = [
  { header: 'Nombre', accessor: 'nombre', sortable: true },
  { header: 'Email', accessor: 'email' },
]

<Table columns={columns} data={data} loading={loading} />
```

### Modal

```jsx
<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Mi Modal"
>
  Contenido
</Modal>
```

### Badge

```jsx
<Badge variant="success">Activo</Badge>
```

Variants: `default`, `primary`, `success`, `warning`, `danger`, `info`

### Input

```jsx
<Input
  label="Nombre"
  placeholder="Ingrese nombre"
  value={value}
  onChange={(e) => setValue(e.target.value)}
  required
/>
```

## Utilidades

### Formateo

```jsx
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
} from '../utils/formatters'

formatCurrency(1500)        // $1,500.00
formatNumber(1234.567, 2)   // 1,234.57
formatDate('2025-12-16')    // 16/12/2025
```

### Validación

```jsx
import {
  validateEmail,
  validateRequired,
  validatePositive,
} from '../utils/validators'

if (!validateEmail(email)) {
  toast.error('Email inválido')
}
```

## Estilos con TailwindCSS

### Colores

```jsx
// Primary
bg-primary-600 text-primary-600 border-primary-600

// Secondary
bg-secondary-900 text-secondary-600

// Estados
bg-green-600    // Success
bg-yellow-600   // Warning
bg-red-600      // Danger
bg-blue-600     // Info
```

### Espaciado

```jsx
p-4      // padding: 1rem
m-4      // margin: 1rem
space-y-4 // espacio vertical entre hijos
gap-4    // gap en grid/flex
```

### Layout

```jsx
flex items-center justify-between
grid grid-cols-3 gap-4
rounded-lg shadow-lg
```

## Notificaciones (Toast)

```jsx
import toast from 'react-hot-toast'

toast.success('Operación exitosa')
toast.error('Error al procesar')
toast('Información')
```

## Estado Global (Zustand)

```jsx
import { useAuthStore } from '../context/useStore'

const MyComponent = () => {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  return <button onClick={logout}>Cerrar sesión</button>
}
```

## Tips Importantes

1. **Siempre usar try/catch** en llamadas API
2. **Mostrar loading states** mientras se cargan datos
3. **Validar formularios** antes de enviar
4. **Usar toast** para feedback al usuario
5. **Responsive design** siempre (mobile-first)
6. **Componentes reutilizables** para código DRY
7. **Nombres descriptivos** en variables y funciones

## Solución Rápida de Problemas

### No se conecta al backend

```bash
# Verificar que backend esté corriendo
curl http://localhost:8000/api/

# Revisar configuración de proxy en vite.config.js
```

### Error de CORS

Verificar configuración CORS en Django backend

### Errores de dependencias

```bash
rm -rf node_modules package-lock.json
npm install
```

### Build falla

```bash
npm run lint
# Corregir errores reportados
npm run build
```

## Recursos Útiles

- **React**: https://react.dev
- **TailwindCSS**: https://tailwindcss.com
- **Vite**: https://vitejs.dev
- **React Router**: https://reactrouter.com
- **Recharts**: https://recharts.org

## Próximos Pasos

1. Familiarizarse con la estructura del proyecto
2. Explorar los componentes existentes
3. Revisar la integración con el backend
4. Personalizar según necesidades
5. Agregar nuevas funcionalidades

Desarrollado con React + Vite + TailwindCSS
