import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Play, CheckCircle, XCircle, Eye } from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import { produccionAPI } from '../../api/axios'
import {
  formatCurrency,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
} from '../../utils/formatters'
import toast from 'react-hot-toast'

const Produccion = () => {
  const [ordenes, setOrdenes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState('todos')
  const [showModal, setShowModal] = useState(false)
  const [selectedOrden, setSelectedOrden] = useState(null)

  useEffect(() => {
    loadOrdenes()
  }, [filterEstado])

  const loadOrdenes = async () => {
    try {
      setLoading(true)
      const params = filterEstado !== 'todos' ? { estado: filterEstado } : {}
      const response = await produccionAPI.getOrdenes(params)
      setOrdenes(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar órdenes')
    } finally {
      setLoading(false)
    }
  }

  const handleIniciarProduccion = async (id) => {
    try {
      await produccionAPI.iniciarProduccion(id)
      toast.success('Producción iniciada')
      loadOrdenes()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al iniciar producción')
    }
  }

  const handleFinalizarProduccion = async (id) => {
    try {
      await produccionAPI.finalizarProduccion(id)
      toast.success('Producción finalizada')
      loadOrdenes()
    } catch (error) {
      toast.error('Error al finalizar producción')
    }
  }

  const columns = [
    {
      header: 'Orden',
      accessor: 'numero_orden',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-bold text-primary-600">#{value}</p>
          <p className="text-xs text-secondary-500">{formatDate(row.fecha_orden)}</p>
        </div>
      ),
    },
    {
      header: 'Cliente',
      accessor: 'cliente_nombre',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium text-secondary-900">{value}</p>
          <p className="text-xs text-secondary-500">{row.estructura_nombre}</p>
        </div>
      ),
    },
    {
      header: 'Cantidad',
      accessor: 'cantidad',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-semibold text-secondary-900">{value.toLocaleString()}</p>
          <p className="text-xs text-secondary-500">unidades</p>
        </div>
      ),
    },
    {
      header: 'Estado',
      accessor: 'estado',
      sortable: true,
      render: (value) => (
        <Badge variant={getStatusColor(value)}>
          {getStatusLabel(value)}
        </Badge>
      ),
    },
    {
      header: 'Prioridad',
      accessor: 'prioridad',
      sortable: true,
      render: (value) => (
        <Badge variant={getPriorityColor(value)}>
          {getPriorityLabel(value)}
        </Badge>
      ),
    },
    {
      header: 'Fecha Entrega',
      accessor: 'fecha_entrega',
      sortable: true,
      render: (value) => {
        const isUrgent = new Date(value) - new Date() < 3 * 24 * 60 * 60 * 1000
        return (
          <span className={isUrgent ? 'text-red-600 font-medium' : 'text-secondary-700'}>
            {formatDate(value)}
          </span>
        )
      },
    },
    {
      header: 'Total',
      accessor: 'costo_total',
      sortable: true,
      render: (value) => (
        <span className="font-semibold text-secondary-900">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: 'Acciones',
      accessor: 'id',
      align: 'center',
      render: (value, row) => (
        <div className="flex items-center justify-center space-x-2">
          {row.estado === 'pendiente' && (
            <Button
              variant="success"
              size="sm"
              icon={Play}
              onClick={(e) => {
                e.stopPropagation()
                handleIniciarProduccion(value)
              }}
            >
              Iniciar
            </Button>
          )}
          {row.estado === 'en_proceso' && (
            <Button
              variant="primary"
              size="sm"
              icon={CheckCircle}
              onClick={(e) => {
                e.stopPropagation()
                handleFinalizarProduccion(value)
              }}
            >
              Finalizar
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedOrden(row)
              setShowModal(true)
            }}
          >
            Ver
          </Button>
        </div>
      ),
    },
  ]

  const filteredOrdenes = ordenes.filter((orden) =>
    orden.numero_orden?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    orden.cliente_nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: ordenes.length,
    pendiente: ordenes.filter((o) => o.estado === 'pendiente').length,
    enProceso: ordenes.filter((o) => o.estado === 'en_proceso').length,
    completado: ordenes.filter((o) => o.estado === 'completado').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Producción</h1>
          <p className="text-secondary-600 mt-1">
            Gestión de órdenes de producción y cotizaciones
          </p>
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>
          Nueva Orden
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card padding={false} hover onClick={() => setFilterEstado('todos')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Total Órdenes</p>
            <p className="text-3xl font-bold text-secondary-900 mt-2">{stats.total}</p>
          </div>
        </Card>

        <Card padding={false} hover onClick={() => setFilterEstado('pendiente')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Pendientes</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendiente}</p>
          </div>
        </Card>

        <Card padding={false} hover onClick={() => setFilterEstado('en_proceso')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">En Proceso</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.enProceso}</p>
          </div>
        </Card>

        <Card padding={false} hover onClick={() => setFilterEstado('completado')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Completadas</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.completado}</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Buscar por número de orden o cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="ghost" icon={Filter}>
            Filtros
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={filteredOrdenes}
          loading={loading}
          sortable
        />
      </Card>

      {/* Modal - Detalle de Orden */}
      {selectedOrden && (
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setSelectedOrden(null)
          }}
          title={`Orden #${selectedOrden.numero_orden}`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-secondary-600">Cliente</p>
                <p className="font-medium text-secondary-900">{selectedOrden.cliente_nombre}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-600">Estado</p>
                <Badge variant={getStatusColor(selectedOrden.estado)}>
                  {getStatusLabel(selectedOrden.estado)}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-secondary-600">Estructura</p>
                <p className="font-medium text-secondary-900">{selectedOrden.estructura_nombre}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-600">Prioridad</p>
                <Badge variant={getPriorityColor(selectedOrden.prioridad)}>
                  {getPriorityLabel(selectedOrden.prioridad)}
                </Badge>
              </div>
            </div>

            {/* Details */}
            <div className="border-t border-secondary-200 pt-4">
              <h3 className="font-semibold text-secondary-900 mb-3">Detalles de Producción</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-secondary-600">Cantidad</p>
                  <p className="font-medium text-secondary-900">
                    {selectedOrden.cantidad.toLocaleString()} unidades
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-600">Dimensiones</p>
                  <p className="font-medium text-secondary-900">
                    {selectedOrden.largo} x {selectedOrden.ancho} x {selectedOrden.alto} cm
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-600">Fecha Orden</p>
                  <p className="font-medium text-secondary-900">
                    {formatDate(selectedOrden.fecha_orden)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-600">Fecha Entrega</p>
                  <p className="font-medium text-secondary-900">
                    {formatDate(selectedOrden.fecha_entrega)}
                  </p>
                </div>
              </div>
            </div>

            {/* Costs */}
            <div className="border-t border-secondary-200 pt-4">
              <h3 className="font-semibold text-secondary-900 mb-3">Costos</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Costo Materiales:</span>
                  <span className="font-medium">{formatCurrency(selectedOrden.costo_materiales)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Costo Producción:</span>
                  <span className="font-medium">{formatCurrency(selectedOrden.costo_produccion)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-primary-600">{formatCurrency(selectedOrden.costo_total)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4 border-t border-secondary-200">
              {selectedOrden.estado === 'pendiente' && (
                <Button
                  className="flex-1"
                  icon={Play}
                  onClick={() => handleIniciarProduccion(selectedOrden.id)}
                >
                  Iniciar Producción
                </Button>
              )}
              {selectedOrden.estado === 'en_proceso' && (
                <Button
                  className="flex-1"
                  variant="success"
                  icon={CheckCircle}
                  onClick={() => handleFinalizarProduccion(selectedOrden.id)}
                >
                  Finalizar Producción
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Produccion
