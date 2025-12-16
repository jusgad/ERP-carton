# Guía de Componentes

Documentación completa de todos los componentes reutilizables del ERP.

## Componentes de Layout

### Sidebar

Barra lateral de navegación con menú colapsable.

**Props:**
- Ninguna (maneja su propio estado)

**Características:**
- Menú colapsable
- Navegación con React Router
- Estados activos visuales
- Animaciones suaves
- Logo y versión

**Uso:**
```jsx
import Sidebar from './components/layout/Sidebar'

<Sidebar />
```

---

### Header

Encabezado principal con búsqueda y menú de usuario.

**Props:**
- Ninguna (maneja su propio estado)

**Características:**
- Barra de búsqueda global
- Notificaciones con badge
- Menú desplegable de usuario
- Logout funcional

**Uso:**
```jsx
import Header from './components/layout/Header'

<Header />
```

---

### Layout

Contenedor principal que combina Sidebar y Header.

**Props:**
- Ninguna (usa Outlet de React Router)

**Características:**
- Layout completo responsive
- Sidebar fijo
- Header sticky
- Content area con max-width

**Uso:**
```jsx
import Layout from './components/layout/Layout'

<Route path="/" element={<Layout />}>
  <Route index element={<Dashboard />} />
</Route>
```

---

## Componentes Comunes

### Button

Botón con múltiples variantes y estados.

**Props:**
- `children` (ReactNode) - Contenido del botón
- `variant` (string) - Estilo visual
  - `primary` (default) - Azul primario
  - `secondary` - Gris
  - `outline` - Borde azul
  - `danger` - Rojo
  - `success` - Verde
  - `ghost` - Transparente
- `size` (string) - Tamaño
  - `sm` - Pequeño
  - `md` (default) - Mediano
  - `lg` - Grande
- `icon` (Component) - Ícono de lucide-react
- `loading` (boolean) - Estado de carga
- `disabled` (boolean) - Deshabilitado
- `className` (string) - Clases adicionales
- `...props` - Props HTML button estándar

**Uso:**
```jsx
import Button from './components/common/Button'
import { Plus } from 'lucide-react'

// Básico
<Button>Click me</Button>

// Con variante e ícono
<Button variant="primary" icon={Plus}>
  Nuevo
</Button>

// Con loading
<Button loading={isLoading} disabled={isLoading}>
  Guardar
</Button>

// Danger
<Button variant="danger" onClick={handleDelete}>
  Eliminar
</Button>
```

---

### Card

Contenedor de contenido con título opcional.

**Props:**
- `children` (ReactNode) - Contenido
- `title` (string) - Título opcional
- `subtitle` (string) - Subtítulo opcional
- `className` (string) - Clases adicionales
- `padding` (boolean) - Agregar padding (default: true)
- `hover` (boolean) - Efecto hover (default: false)
- `actions` (ReactNode) - Elementos en el header

**Uso:**
```jsx
import Card from './components/common/Card'

// Básico
<Card>
  <p>Contenido</p>
</Card>

// Con título
<Card title="Mi Card" subtitle="Descripción">
  <p>Contenido</p>
</Card>

// Con acciones
<Card
  title="Productos"
  actions={
    <Button size="sm">Ver todos</Button>
  }
>
  <Table data={data} />
</Card>

// Hover effect
<Card hover onClick={handleClick}>
  Click me
</Card>
```

---

### Table

Tabla de datos con ordenamiento y paginación.

**Props:**
- `columns` (Array) - Configuración de columnas
  - `header` (string) - Encabezado
  - `accessor` (string) - Clave en data
  - `sortable` (boolean) - Permitir orden
  - `align` (string) - left | center | right
  - `render` (function) - Custom render
- `data` (Array) - Datos a mostrar
- `loading` (boolean) - Estado de carga
- `sortable` (boolean) - Habilitar ordenamiento
- `onSort` (function) - Callback de ordenamiento
- `sortColumn` (string) - Columna ordenada
- `sortDirection` (string) - asc | desc
- `onRowClick` (function) - Click en fila

**Uso:**
```jsx
import Table from './components/common/Table'

const columns = [
  {
    header: 'Nombre',
    accessor: 'nombre',
    sortable: true,
  },
  {
    header: 'Email',
    accessor: 'email',
  },
  {
    header: 'Estado',
    accessor: 'activo',
    render: (value) => (
      <Badge variant={value ? 'success' : 'danger'}>
        {value ? 'Activo' : 'Inactivo'}
      </Badge>
    ),
  },
]

<Table
  columns={columns}
  data={users}
  loading={loading}
  sortable
  onRowClick={(row) => console.log(row)}
/>
```

---

### Modal

Diálogo modal centrado.

**Props:**
- `isOpen` (boolean) - Estado abierto/cerrado
- `onClose` (function) - Callback al cerrar
- `title` (string) - Título
- `children` (ReactNode) - Contenido
- `size` (string) - Tamaño
  - `sm` - Pequeño (max-w-md)
  - `md` (default) - Mediano (max-w-2xl)
  - `lg` - Grande (max-w-4xl)
  - `xl` - Extra grande (max-w-6xl)
- `footer` (ReactNode) - Botones de acción
- `showCloseButton` (boolean) - Mostrar X (default: true)

**Uso:**
```jsx
import Modal from './components/common/Modal'

const [showModal, setShowModal] = useState(false)

<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Crear Usuario"
  size="lg"
  footer={
    <>
      <Button variant="secondary" onClick={() => setShowModal(false)}>
        Cancelar
      </Button>
      <Button onClick={handleSave}>
        Guardar
      </Button>
    </>
  }
>
  <form>
    <Input label="Nombre" />
    <Input label="Email" />
  </form>
</Modal>
```

---

### Badge

Etiqueta pequeña para estados.

**Props:**
- `children` (ReactNode) - Texto
- `variant` (string) - Estilo
  - `default` - Gris
  - `primary` - Azul
  - `success` - Verde
  - `warning` - Amarillo
  - `danger` - Rojo
  - `info` - Azul claro
- `size` (string) - Tamaño
  - `sm` - Pequeño
  - `md` (default) - Mediano
  - `lg` - Grande
- `className` (string) - Clases adicionales

**Uso:**
```jsx
import Badge from './components/common/Badge'

<Badge variant="success">Activo</Badge>
<Badge variant="warning">Pendiente</Badge>
<Badge variant="danger">Cancelado</Badge>
<Badge variant="primary" size="lg">Nuevo</Badge>
```

---

### Input

Campo de entrada de texto con label y validación.

**Props:**
- `label` (string) - Etiqueta
- `error` (string) - Mensaje de error
- `helperText` (string) - Texto de ayuda
- `icon` (Component) - Ícono izquierdo
- `className` (string) - Clases adicionales
- `required` (boolean) - Campo requerido
- `...props` - Props HTML input estándar

**Uso:**
```jsx
import Input from './components/common/Input'
import { Mail, User } from 'lucide-react'

// Básico
<Input
  label="Nombre"
  placeholder="Ingrese nombre"
  value={nombre}
  onChange={(e) => setNombre(e.target.value)}
/>

// Con ícono
<Input
  label="Email"
  icon={Mail}
  type="email"
  placeholder="correo@ejemplo.com"
/>

// Con validación
<Input
  label="Teléfono"
  error={errors.telefono}
  helperText="10 dígitos"
  required
/>

// Disabled
<Input
  label="Código"
  value={codigo}
  disabled
/>
```

---

## Componentes de Gráficos

### LineChart

Gráfico de líneas usando Recharts.

**Props:**
- `data` (Array) - Datos del gráfico
- `dataKeys` (Array) - Claves a graficar
- `colors` (Array) - Colores para cada línea
- `height` (number) - Altura en px (default: 300)

**Uso:**
```jsx
import LineChart from './components/charts/LineChart'

const data = [
  { name: 'Ene', ventas: 4000, costos: 2400 },
  { name: 'Feb', ventas: 3000, costos: 1398 },
  { name: 'Mar', ventas: 2000, costos: 9800 },
]

<LineChart
  data={data}
  dataKeys={['ventas', 'costos']}
  colors={['#3b82f6', '#ef4444']}
  height={400}
/>
```

---

### BarChart

Gráfico de barras usando Recharts.

**Props:**
- `data` (Array) - Datos del gráfico
- `dataKeys` (Array) - Claves a graficar
- `colors` (Array) - Colores para cada barra
- `height` (number) - Altura en px (default: 300)

**Uso:**
```jsx
import BarChart from './components/charts/BarChart'

const data = [
  { name: 'Kraft', cantidad: 2400 },
  { name: 'Test', cantidad: 1800 },
  { name: 'Medium', cantidad: 2200 },
]

<BarChart
  data={data}
  dataKeys={['cantidad']}
  colors={['#8b5cf6']}
  height={350}
/>
```

---

## Hooks Personalizados

### useFetch

Hook para realizar peticiones API con loading y error.

**Parámetros:**
- `apiFunction` (function) - Función que retorna Promise
- `dependencies` (Array) - Dependencias para refetch

**Retorna:**
- `data` - Datos de la respuesta
- `loading` - Estado de carga
- `error` - Error si existe
- `refetch` - Función para recargar

**Uso:**
```jsx
import useFetch from './hooks/useFetch'
import { productosAPI } from './api/axios'

const MyComponent = () => {
  const { data, loading, error, refetch } = useFetch(
    () => productosAPI.getAll(),
    [] // dependencies
  )

  if (loading) return <div>Cargando...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      {data.map(item => <div key={item.id}>{item.nombre}</div>)}
      <button onClick={refetch}>Recargar</button>
    </div>
  )
}
```

---

## Estado Global (Zustand)

### useAuthStore

Store de autenticación.

**Estado:**
- `user` - Usuario actual
- `token` - JWT token
- `isAuthenticated` - Boolean

**Acciones:**
- `login(credentials)` - Iniciar sesión
- `logout()` - Cerrar sesión

**Uso:**
```jsx
import { useAuthStore } from './context/useStore'

const MyComponent = () => {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  return (
    <div>
      <p>Bienvenido {user.username}</p>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  )
}
```

---

## Utilidades

### Formatters

Funciones de formateo en `utils/formatters.js`:

```jsx
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  getStockLevel,
} from './utils/formatters'

// Moneda
formatCurrency(1500.50) // "$1,500.50"

// Números
formatNumber(1234.567, 2) // "1,234.57"

// Fechas
formatDate('2025-12-16') // "16/12/2025"
formatDateTime('2025-12-16T14:30:00') // "16/12/2025 14:30"

// Estados
getStatusColor('completado') // "success"
getStatusLabel('en_proceso') // "En Proceso"

// Prioridades
getPriorityColor('alta') // "danger"
getPriorityLabel('media') // "Media"

// Stock
getStockLevel(50, 100)
// { level: 'low', color: 'warning', label: 'Stock bajo' }
```

### Validators

Funciones de validación en `utils/validators.js`:

```jsx
import {
  validateEmail,
  validateRFC,
  validatePhone,
  validateRequired,
  validateNumber,
  validatePositive,
  validateDate,
  validateFutureDate,
} from './utils/validators'

// Email
validateEmail('test@example.com') // true

// RFC
validateRFC('XAXX010101000') // true

// Teléfono
validatePhone('5551234567') // true

// Requerido
validateRequired(value) // true/false

// Número en rango
validateNumber(50, 0, 100) // true

// Número positivo
validatePositive(10) // true

// Fecha válida
validateDate('2025-12-16') // true

// Fecha futura
validateFutureDate('2025-12-20') // true
```

---

## Mejores Prácticas

### 1. Componentes

- Mantener componentes pequeños y enfocados
- Usar props con valores por defecto
- Documentar props complejas
- Extraer lógica a hooks personalizados

### 2. Estado

- Preferir estado local cuando sea posible
- Usar Zustand solo para estado global crítico
- Evitar prop drilling innecesario

### 3. Estilos

- Usar clases de TailwindCSS
- Mantener consistencia visual
- Usar las variables de color definidas
- Mobile-first siempre

### 4. Rendimiento

- Memorizar componentes pesados con React.memo
- Usar useMemo para cálculos costosos
- Implementar lazy loading cuando sea necesario
- Optimizar imágenes

### 5. Accesibilidad

- Agregar labels a todos los inputs
- Usar roles ARIA apropiados
- Asegurar contraste de colores
- Soportar navegación por teclado

---

Desarrollado con React + Vite + TailwindCSS
