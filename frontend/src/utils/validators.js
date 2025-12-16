/**
 * Utilidades de validación para formularios
 */

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

export const validateRFC = (rfc) => {
  const regex = /^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/
  return regex.test(rfc.toUpperCase())
}

export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length >= 10
}

export const validateRequired = (value) => {
  return value && value.toString().trim().length > 0
}

export const validateNumber = (value, min = 0, max = Infinity) => {
  const num = parseFloat(value)
  return !isNaN(num) && num >= min && num <= max
}

export const validatePositive = (value) => {
  const num = parseFloat(value)
  return !isNaN(num) && num > 0
}

export const validateDate = (date) => {
  const dateObj = new Date(date)
  return dateObj instanceof Date && !isNaN(dateObj)
}

export const validateFutureDate = (date) => {
  const dateObj = new Date(date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return dateObj >= today
}
