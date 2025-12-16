import { Loader2 } from 'lucide-react'
import clsx from 'clsx'

// Spinner component
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  return (
    <Loader2
      className={clsx(
        'animate-spin text-primary-600',
        sizes[size],
        className
      )}
    />
  )
}

// Full page loading
export const PageLoader = ({ message = 'Cargando...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Spinner size="xl" />
      {message && (
        <p className="text-gray-600 text-lg font-medium animate-pulse">
          {message}
        </p>
      )}
    </div>
  )
}

// Inline loading
export const InlineLoader = ({ size = 'sm', text = '' }) => {
  return (
    <div className="flex items-center space-x-2">
      <Spinner size={size} />
      {text && <span className="text-gray-600 text-sm">{text}</span>}
    </div>
  )
}

// Skeleton loaders for better UX
export const Skeleton = ({ className = '', variant = 'text' }) => {
  const variants = {
    text: 'h-4 w-full',
    title: 'h-8 w-3/4',
    button: 'h-10 w-24',
    card: 'h-32 w-full',
    avatar: 'h-12 w-12 rounded-full',
    thumbnail: 'h-24 w-24',
  }

  return (
    <div
      className={clsx(
        'animate-pulse bg-gray-200 rounded',
        variants[variant],
        className
      )}
    />
  )
}

// Table skeleton
export const TableSkeleton = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} variant="text" className="flex-1" />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} variant="text" className="flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}

// Card skeleton
export const CardSkeleton = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card space-y-3">
          <Skeleton variant="title" />
          <Skeleton variant="text" />
          <Skeleton variant="text" className="w-2/3" />
          <div className="flex space-x-2 pt-2">
            <Skeleton variant="button" />
            <Skeleton variant="button" />
          </div>
        </div>
      ))}
    </>
  )
}

// Stat card skeleton
export const StatCardSkeleton = ({ count = 4 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
              <Skeleton variant="text" className="w-24" />
              <Skeleton variant="title" className="w-32" />
              <Skeleton variant="text" className="w-20" />
            </div>
            <Skeleton variant="avatar" />
          </div>
        </div>
      ))}
    </>
  )
}

// Overlay loading (for actions over content)
export const OverlayLoader = ({ message = 'Procesando...' }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 shadow-2xl flex flex-col items-center space-y-4">
        <Spinner size="xl" />
        <p className="text-gray-700 text-lg font-medium">{message}</p>
      </div>
    </div>
  )
}

// Default export
const Loading = {
  Spinner,
  PageLoader,
  InlineLoader,
  Skeleton,
  TableSkeleton,
  CardSkeleton,
  StatCardSkeleton,
  OverlayLoader,
}

export default Loading
