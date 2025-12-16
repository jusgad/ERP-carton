/**
 * Constantes globales de la aplicación
 */

// Estados de órdenes
export const ESTADOS_ORDEN = {
  COTIZACION: 'cotizacion',
  PENDIENTE: 'pendiente',
  EN_PROCESO: 'en_proceso',
  COMPLETADO: 'completado',
  CANCELADO: 'cancelado',
}

// Prioridades
export const PRIORIDADES = {
  BAJA: 'baja',
  MEDIA: 'media',
  ALTA: 'alta',
}

// Tipos de cliente
export const TIPOS_CLIENTE = {
  CLIENTE: 'cliente',
  PROVEEDOR: 'proveedor',
}

// Tipos de materia prima
export const TIPOS_MATERIA_PRIMA = {
  KRAFT: 'Kraft',
  TEST: 'Test',
  MEDIUM: 'Medium',
  WHITE_TOP: 'White Top',
  CORRUGADO: 'Corrugado',
}

// Niveles de stock
export const NIVELES_STOCK = {
  VACIO: 'empty',
  BAJO: 'low',
  MEDIO: 'medium',
  ALTO: 'high',
}

// Roles de usuario
export const ROLES = {
  ADMIN: 'admin',
  SUPERVISOR: 'supervisor',
  OPERADOR: 'operador',
  VENDEDOR: 'vendedor',
}

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 25,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
}

// Configuración de API
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 segundos
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 segundo
}

// Formato de fechas
export const DATE_FORMATS = {
  DISPLAY: 'dd/MM/yyyy',
  DISPLAY_WITH_TIME: 'dd/MM/yyyy HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: "yyyy-MM-dd'T'HH:mm:ss",
}

// Mensajes de validación
export const VALIDATION_MESSAGES = {
  REQUIRED: 'Este campo es requerido',
  EMAIL_INVALID: 'Email inválido',
  PHONE_INVALID: 'Teléfono inválido',
  NUMBER_INVALID: 'Debe ser un número válido',
  POSITIVE_REQUIRED: 'Debe ser un número positivo',
  MIN_LENGTH: (min) => `Debe tener al menos ${min} caracteres`,
  MAX_LENGTH: (max) => `No puede exceder ${max} caracteres`,
  DATE_INVALID: 'Fecha inválida',
  DATE_FUTURE: 'La fecha debe ser futura',
}

// Íconos por módulo (usando nombres de lucide-react)
export const MODULE_ICONS = {
  DASHBOARD: 'LayoutDashboard',
  PRODUCTOS: 'Package',
  INVENTARIO: 'Warehouse',
  PRODUCCION: 'Factory',
  CLIENTES: 'Users',
}
