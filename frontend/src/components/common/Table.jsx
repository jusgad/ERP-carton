import clsx from 'clsx'
import { ChevronUp, ChevronDown } from 'lucide-react'

const Table = ({
  columns,
  data,
  loading = false,
  sortable = true,
  onSort,
  sortColumn,
  sortDirection,
  onRowClick,
}) => {
  const handleSort = (column) => {
    if (!sortable || !column.sortable) return
    onSort?.(column.accessor)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="loading-spinner w-12 h-12" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-secondary-500">
        <p className="text-lg font-medium">No hay datos disponibles</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full">
        <thead className="bg-secondary-50 border-b border-secondary-200">
          <tr>
            {columns.map((column) => (
              <th
                key={column.accessor}
                className={clsx(
                  'px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider',
                  sortable && column.sortable && 'cursor-pointer hover:bg-secondary-100 select-none',
                  column.align === 'center' && 'text-center',
                  column.align === 'right' && 'text-right'
                )}
                onClick={() => handleSort(column)}
              >
                <div className="flex items-center space-x-2">
                  <span>{column.header}</span>
                  {sortable && column.sortable && sortColumn === column.accessor && (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-secondary-200">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={clsx(
                'hover:bg-secondary-50 transition-colors',
                onRowClick && 'cursor-pointer'
              )}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((column) => (
                <td
                  key={column.accessor}
                  className={clsx(
                    'px-6 py-4 text-sm text-secondary-900',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right'
                  )}
                >
                  {column.render
                    ? column.render(row[column.accessor], row)
                    : row[column.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table
