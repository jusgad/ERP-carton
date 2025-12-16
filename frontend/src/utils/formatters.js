import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value || 0)
}

export const formatNumber = (value, decimals = 2) => {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value || 0)
}

export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  if (!date) return '-'
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr, { locale: es })
  } catch (error) {
    return '-'
  }
}

export const formatDateTime = (date) => {
  return formatDate(date, 'dd/MM/yyyy HH:mm')
}

export const getStatusColor = (status) => {
  const colors = {
    pendiente: 'warning',
    en_proceso: 'info',
    completado: 'success',
    cancelado: 'danger',
    cotizacion: 'default',
  }
  return colors[status] || 'default'
}

export const getStatusLabel = (status) => {
  const labels = {
    pendiente: 'Pendiente',
    en_proceso: 'En Proceso',
    completado: 'Completado',
    cancelado: 'Cancelado',
    cotizacion: 'Cotización',
  }
  return labels[status] || status
}

export const getPriorityColor = (priority) => {
  const colors = {
    baja: 'default',
    media: 'warning',
    alta: 'danger',
  }
  return colors[priority] || 'default'
}

export const getPriorityLabel = (priority) => {
  const labels = {
    baja: 'Baja',
    media: 'Media',
    alta: 'Alta',
  }
  return labels[priority] || priority
}

export const getStockLevel = (stock, stockMinimo) => {
  if (stock <= 0) return { level: 'empty', color: 'danger', label: 'Sin stock' }
  if (stock <= stockMinimo) return { level: 'low', color: 'warning', label: 'Stock bajo' }
  if (stock <= stockMinimo * 2) return { level: 'medium', color: 'info', label: 'Stock medio' }
  return { level: 'high', color: 'success', label: 'Stock adecuado' }
}
