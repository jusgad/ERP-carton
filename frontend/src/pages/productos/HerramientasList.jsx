import { useState, useEffect } from 'react'
import {
  Wrench,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { Select, Textarea } from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import { PageLoader } from '../../components/common/Loading'
import { productosAPI } from '../../api/axios'
import { formatCurrency, formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

const HerramientasList = () => {
  const [herramientas, setHerramientas] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  useEffect(() => {
    loadHerramientas()
  }, [])

  const loadHerramientas = async () => {
    try {
      setLoading(true)
      const response = await productosAPI.getHerramientas()
      setHerramientas(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar herramientas')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (item) => {
    setSelectedItem(item)
    setIsModalOpen(true)
  }

  const handleDelete = async () => {
    try {
      await productosAPI.deleteHerramienta(selectedItem.id)
      toast.success('Herramienta eliminada correctamente')
      loadHerramientas()
      setIsDeleteModalOpen(false)
      setSelectedItem(null)
    } catch (error) {
      toast.error('Error al eliminar herramienta')
    }
  }

  const handleSave = async (formData) => {
    try {
      if (selectedItem) {
        await productosAPI.updateHerramienta(selectedItem.id, formData)
        toast.success('Herramienta actualizada')
      } else {
        await productosAPI.createHerramienta(formData)
        toast.success('Herramienta creada')
      }
      loadHerramientas()
      setIsModalOpen(false)
      setSelectedItem(null)
    } catch (error) {
      toast.error('Error al guardar herramienta')
    }
  }

  const filteredData = herramientas.filter((item) => {
    const matchesSearch =
      item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.codigo?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesEstado = !filterEstado || item.estado === filterEstado
    return matchesSearch && matchesEstado
  })

  const estadoOptions = [
    { value: '', label: 'Todos los estados' },
    { value: 'disponible', label: 'Disponible' },
    { value: 'en_uso', label: 'En Uso' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
    { value: 'reparacion', label: 'Reparación' },
  ]

  const getEstadoBadge = (estado) => {
    const badges = {
      disponible: { variant: 'success', icon: CheckCircle, label: 'Disponible' },
      en_uso: { variant: 'info', icon: null, label: 'En Uso' },
      mantenimiento: { variant: 'warning', icon: AlertCircle, label: 'Mantenimiento' },
      reparacion: { variant: 'danger', icon: AlertCircle, label: 'Reparación' },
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

  const columns = [
    {
      header: 'Herramienta',
      accessor: 'nombre',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{row.codigo || 'Sin código'}</p>
        </div>
      ),
    },
    {
      header: 'Tipo',
      accessor: 'tipo',
      sortable: true,
      render: (value) => (
        <Badge variant="default" size="sm">
          {value}
        </Badge>
      ),
    },
    {
      header: 'Estado',
      accessor: 'estado',
      sortable: true,
      render: (value) => getEstadoBadge(value),
    },
    {
      header: 'Estructura',
      accessor: 'estructura_nombre',
      render: (value) => value || <span className="text-gray-400">Sin asignar</span>,
    },
    {
      header: 'Costo',
      accessor: 'costo',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900 font-medium">{formatCurrency(value)}</span>
      ),
    },
    {
      header: 'Última Revisión',
      accessor: 'ultima_revision',
      sortable: true,
      render: (value) => (
        <span className="text-gray-600">{formatDate(value) || 'N/A'}</span>
      ),
    },
    {
      header: 'Acciones',
      accessor: 'id',
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Editar"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedItem(row)
              setIsDeleteModalOpen(true)
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  if (loading) {
    return <PageLoader message="Cargando herramientas..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Herramientas y Troqueles
          </h1>
          <p className="text-gray-600 mt-1">
            Gestiona las herramientas de producción
          </p>
        </div>
        <Button
          icon={Plus}
          onClick={() => {
            setSelectedItem(null)
            setIsModalOpen(true)
          }}
        >
          Nueva Herramienta
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Input
              icon={Search}
              placeholder="Buscar por nombre o código..."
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
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {filteredData.length} de {herramientas.length} herramientas
        </p>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <Table columns={columns} data={filteredData} sortable />
      </Card>

      {/* Create/Edit Modal */}
      <HerramientaFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedItem(null)
        }}
        onSave={handleSave}
        initialData={selectedItem}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar eliminación"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-gray-700">
          ¿Está seguro de que desea eliminar la herramienta{' '}
          <strong>{selectedItem?.nombre}</strong>? Esta acción no se puede
          deshacer.
        </p>
      </Modal>
    </div>
  )
}

// Form Modal Component
const HerramientaFormModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    codigo: '',
    tipo: '',
    estado: 'disponible',
    costo: '',
    observaciones: '',
  })

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    } else {
      setFormData({
        nombre: '',
        codigo: '',
        tipo: '',
        estado: 'disponible',
        costo: '',
        observaciones: '',
      })
    }
  }, [initialData])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  const tipoOptions = [
    { value: 'troquel', label: 'Troquel' },
    { value: 'matriz', label: 'Matriz' },
    { value: 'molde', label: 'Molde' },
    { value: 'cuchilla', label: 'Cuchilla' },
    { value: 'otro', label: 'Otro' },
  ]

  const estadoOptions = [
    { value: 'disponible', label: 'Disponible' },
    { value: 'en_uso', label: 'En Uso' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
    { value: 'reparacion', label: 'Reparación' },
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar Herramienta' : 'Nueva Herramienta'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>Guardar</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nombre"
          required
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
        />

        <Input
          label="Código"
          value={formData.codigo}
          onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Tipo"
            required
            options={tipoOptions}
            value={formData.tipo}
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
          />

          <Select
            label="Estado"
            required
            options={estadoOptions}
            value={formData.estado}
            onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
          />
        </div>

        <Input
          label="Costo"
          type="number"
          step="0.01"
          value={formData.costo}
          onChange={(e) => setFormData({ ...formData, costo: e.target.value })}
        />

        <Textarea
          label="Observaciones"
          rows={3}
          value={formData.observaciones}
          onChange={(e) =>
            setFormData({ ...formData, observaciones: e.target.value })
          }
          placeholder="Notas adicionales sobre la herramienta..."
        />
      </form>
    </Modal>
  )
}

export default HerramientasList
