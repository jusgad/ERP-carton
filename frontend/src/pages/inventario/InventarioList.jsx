import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Lock,
  Unlock,
} from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { Select } from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import Table from '../../components/common/Table'
import { PageLoader } from '../../components/common/Loading'
import { inventarioAPI } from '../../api/axios'
import { formatNumber, formatDate, getStockLevel } from '../../utils/formatters'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const InventarioList = () => {
  const [inventario, setInventario] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState('')
  const [filterNivel, setFilterNivel] = useState('')

  useEffect(() => {
    loadInventario()
  }, [])

  const loadInventario = async () => {
    try {
      setLoading(true)
      const response = await inventarioAPI.getStock()
      setInventario(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar inventario')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const filteredData = inventario.filter((item) => {
    const matchesSearch =
      item.materia_prima_nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.lote?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesEstado = !filterEstado || item.estado === filterEstado

    let matchesNivel = true
    if (filterNivel) {
      const level = getStockLevel(item.cantidad_actual, item.stock_minimo)
      matchesNivel = level.level === filterNivel
    }

    return matchesSearch && matchesEstado && matchesNivel
  })

  const estadoOptions = [
    { value: '', label: 'Todos los estados' },
    { value: 'disponible', label: 'Disponible' },
    { value: 'bloqueado', label: 'Bloqueado' },
    { value: 'reservado', label: 'Reservado' },
  ]

  const nivelOptions = [
    { value: '', label: 'Todos los niveles' },
    { value: 'empty', label: 'Sin Stock' },
    { value: 'low', label: 'Stock Bajo' },
    { value: 'medium', label: 'Stock Medio' },
    { value: 'high', label: 'Stock Adecuado' },
  ]

  const getEstadoBadge = (estado) => {
    const badges = {
      disponible: { variant: 'success', icon: Unlock, label: 'Disponible' },
      bloqueado: { variant: 'danger', icon: Lock, label: 'Bloqueado' },
      reservado: { variant: 'warning', icon: null, label: 'Reservado' },
    }
    const config = badges[estado] || badges.disponible
    const Icon = config.icon

    return (
      <Badge variant={config.variant} size="sm">
        {Icon && <Icon className="w-3 h-3 mr-1" />}
        {config.label}
      </Badge>
    )
  }

  const StockProgressBar = ({ cantidad, minimo, maximo }) => {
    const percentage = maximo > 0 ? (cantidad / maximo) * 100 : 0
    const level = getStockLevel(cantidad, minimo)

    const colorClasses = {
      empty: 'bg-red-500',
      low: 'bg-yellow-500',
      medium: 'bg-blue-500',
      high: 'bg-green-500',
    }

    return (
      <div className="w-full">
        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
          <span>{formatNumber(cantidad, 0)} kg</span>
          <span className="text-gray-400">Max: {formatNumber(maximo, 0)} kg</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={clsx('h-full transition-all duration-300', colorClasses[level.level])}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    )
  }

  const columns = [
    {
      header: 'Materia Prima',
      accessor: 'materia_prima_nombre',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">Lote: {row.lote}</p>
        </div>
      ),
    },
    {
      header: 'Stock Actual',
      accessor: 'cantidad_actual',
      sortable: true,
      render: (value, row) => {
        const level = getStockLevel(value, row.stock_minimo)
        return (
          <div>
            <p className="font-bold text-lg text-gray-900">{formatNumber(value, 0)} kg</p>
            <Badge variant={level.color} size="sm">
              {level.label}
            </Badge>
          </div>
        )
      },
    },
    {
      header: 'Disponibilidad',
      accessor: 'stock_disponible',
      sortable: true,
      render: (value, row) => (
        <div className="w-48">
          <StockProgressBar
            cantidad={value}
            minimo={row.stock_minimo}
            maximo={row.capacidad_maxima}
          />
        </div>
      ),
    },
    {
      header: 'Ubicación',
      accessor: 'ubicacion',
      render: (value) => (
        <span className="text-gray-700">{value || 'Sin ubicación'}</span>
      ),
    },
    {
      header: 'Estado',
      accessor: 'estado',
      sortable: true,
      render: (value) => getEstadoBadge(value),
    },
    {
      header: 'Última Actualización',
      accessor: 'fecha_actualizacion',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-600">{formatDate(value)}</span>
      ),
    },
  ]

  // Stats Cards
  const stats = {
    total: inventario.length,
    bajo: inventario.filter((i) => {
      const level = getStockLevel(i.cantidad_actual, i.stock_minimo)
      return level.level === 'low' || level.level === 'empty'
    }).length,
    disponible: inventario.filter((i) => i.estado === 'disponible').length,
    bloqueado: inventario.filter((i) => i.estado === 'bloqueado').length,
  }

  if (loading) {
    return <PageLoader message="Cargando inventario..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
          <p className="text-gray-600 mt-1">
            Control de stock de materias primas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/inventario/movimientos">
            <Button variant="secondary">Ver Movimientos</Button>
          </Link>
          <Button icon={Plus}>Registrar Entrada</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Items</p>
              <p className="text-3xl font-bold mt-2">{stats.total}</p>
            </div>
            <Package className="w-10 h-10 text-white opacity-80" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-medium">Stock Bajo</p>
              <p className="text-3xl font-bold mt-2">{stats.bajo}</p>
            </div>
            <AlertTriangle className="w-10 h-10 text-white opacity-80" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Disponibles</p>
              <p className="text-3xl font-bold mt-2">{stats.disponible}</p>
            </div>
            <CheckCircle className="w-10 h-10 text-white opacity-80" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Bloqueados</p>
              <p className="text-3xl font-bold mt-2">{stats.bloqueado}</p>
            </div>
            <Lock className="w-10 h-10 text-white opacity-80" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Input
              icon={Search}
              placeholder="Buscar por materia prima o lote..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select
            options={estadoOptions}
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            placeholder="Filtrar por estado"
          />
          <Select
            options={nivelOptions}
            value={filterNivel}
            onChange={(e) => setFilterNivel(e.target.value)}
            placeholder="Filtrar por nivel"
          />
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {filteredData.length} de {inventario.length} items de
          inventario
        </p>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <Table columns={columns} data={filteredData} sortable />
      </Card>
    </div>
  )
}

export default InventarioList
