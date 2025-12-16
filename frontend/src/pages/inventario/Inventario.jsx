import { useState, useEffect } from 'react'
import { Plus, Search, Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import { inventarioAPI } from '../../api/axios'
import { formatNumber, formatDate, getStockLevel } from '../../utils/formatters'
import toast from 'react-hot-toast'

const Inventario = () => {
  const [inventario, setInventario] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [filterStatus, setFilterStatus] = useState('todos')

  useEffect(() => {
    loadInventario()
  }, [])

  const loadInventario = async () => {
    try {
      setLoading(true)
      const response = await inventarioAPI.getAll()
      setInventario(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar inventario')
    } finally {
      setLoading(false)
    }
  }

  const handleRegistrarEntrada = async (data) => {
    try {
      await inventarioAPI.registrarEntrada(data)
      toast.success('Entrada registrada exitosamente')
      loadInventario()
      setShowModal(false)
    } catch (error) {
      toast.error('Error al registrar entrada')
    }
  }

  const columns = [
    {
      header: 'Material',
      accessor: 'materia_prima_nombre',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className="bg-primary-100 p-2 rounded-lg">
            <Package className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="font-medium text-secondary-900">{value}</p>
            <p className="text-xs text-secondary-500">Lote: {row.lote}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Stock Actual',
      accessor: 'stock',
      sortable: true,
      render: (value, row) => {
        const stockInfo = getStockLevel(value, row.stock_minimo)
        return (
          <div>
            <p className="font-bold text-lg text-secondary-900">
              {formatNumber(value, 2)} kg
            </p>
            <Badge variant={stockInfo.color} size="sm">
              {stockInfo.label}
            </Badge>
          </div>
        )
      },
    },
    {
      header: 'Stock Mínimo',
      accessor: 'stock_minimo',
      sortable: true,
      render: (value) => (
        <span className="text-secondary-600">{formatNumber(value, 2)} kg</span>
      ),
    },
    {
      header: 'Ubicación',
      accessor: 'ubicacion',
      render: (value) => (
        <span className="text-secondary-600">{value || 'Sin asignar'}</span>
      ),
    },
    {
      header: 'Fecha Ingreso',
      accessor: 'fecha_ingreso',
      sortable: true,
      render: (value) => formatDate(value),
    },
    {
      header: 'Estado',
      accessor: 'bloqueado',
      render: (value, row) => {
        if (value) {
          return <Badge variant="danger">Bloqueado</Badge>
        }
        const stockInfo = getStockLevel(row.stock, row.stock_minimo)
        if (stockInfo.level === 'empty') {
          return <Badge variant="danger">Sin stock</Badge>
        }
        if (stockInfo.level === 'low') {
          return <Badge variant="warning">Stock bajo</Badge>
        }
        return <Badge variant="success">Disponible</Badge>
      },
    },
  ]

  const filteredInventario = inventario
    .filter((item) => {
      const matchesSearch =
        item.materia_prima_nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.lote?.toLowerCase().includes(searchTerm.toLowerCase())

      if (filterStatus === 'todos') return matchesSearch
      if (filterStatus === 'bajo') {
        const stockInfo = getStockLevel(item.stock, item.stock_minimo)
        return matchesSearch && stockInfo.level === 'low'
      }
      if (filterStatus === 'bloqueado') {
        return matchesSearch && item.bloqueado
      }
      return matchesSearch
    })

  const stats = {
    total: inventario.length,
    bajo: inventario.filter((i) => getStockLevel(i.stock, i.stock_minimo).level === 'low').length,
    bloqueado: inventario.filter((i) => i.bloqueado).length,
    valorTotal: inventario.reduce((sum, i) => sum + (i.stock * (i.costo_unitario || 0)), 0),
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Inventario</h1>
          <p className="text-secondary-600 mt-1">
            Control y gestión de materias primas en almacén
          </p>
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>
          Registrar Entrada
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card padding={false}>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Items</p>
                <p className="text-2xl font-bold text-secondary-900 mt-1">
                  {stats.total}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Stock Bajo</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {stats.bajo}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <TrendingDown className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Bloqueados</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {stats.bloqueado}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Valor Total</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  ${formatNumber(stats.valorTotal, 0)}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Buscar por material o lote..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex space-x-2">
            <Button
              variant={filterStatus === 'todos' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setFilterStatus('todos')}
            >
              Todos
            </Button>
            <Button
              variant={filterStatus === 'bajo' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setFilterStatus('bajo')}
            >
              Stock Bajo
            </Button>
            <Button
              variant={filterStatus === 'bloqueado' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setFilterStatus('bloqueado')}
            >
              Bloqueados
            </Button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={filteredInventario}
          loading={loading}
          sortable
          onRowClick={(row) => setSelectedItem(row)}
        />
      </Card>

      {/* Modal - Registrar Entrada */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Entrada de Material"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button>Registrar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Material" placeholder="Seleccionar material" required />
          <Input label="Lote" placeholder="Número de lote" required />
          <Input label="Cantidad (kg)" type="number" placeholder="0.00" required />
          <Input label="Ubicación" placeholder="Ej: Almacén A - Rack 1" />
          <Input label="Fecha de Ingreso" type="date" required />
        </div>
      </Modal>
    </div>
  )
}

export default Inventario
