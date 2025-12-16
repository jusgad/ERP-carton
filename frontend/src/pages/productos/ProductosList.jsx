import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { Select } from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import { PageLoader } from '../../components/common/Loading'
import { productosAPI } from '../../api/axios'
import { formatNumber } from '../../utils/formatters'
import toast from 'react-hot-toast'

const ProductosList = () => {
  const [materiasPrimas, setMateriasPrimas] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTipo, setFilterTipo] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  useEffect(() => {
    loadMateriasPrimas()
  }, [])

  const loadMateriasPrimas = async () => {
    try {
      setLoading(true)
      const response = await productosAPI.getMateriasPrimas()
      setMateriasPrimas(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar materias primas')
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
      await productosAPI.deleteMateriaPrima(selectedItem.id)
      toast.success('Materia prima eliminada correctamente')
      loadMateriasPrimas()
      setIsDeleteModalOpen(false)
      setSelectedItem(null)
    } catch (error) {
      toast.error('Error al eliminar materia prima')
    }
  }

  const handleSave = async (formData) => {
    try {
      if (selectedItem) {
        await productosAPI.updateMateriaPrima(selectedItem.id, formData)
        toast.success('Materia prima actualizada')
      } else {
        await productosAPI.createMateriaPrima(formData)
        toast.success('Materia prima creada')
      }
      loadMateriasPrimas()
      setIsModalOpen(false)
      setSelectedItem(null)
    } catch (error) {
      toast.error('Error al guardar materia prima')
    }
  }

  const filteredData = materiasPrimas.filter((item) => {
    const matchesSearch =
      item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tipo?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTipo = !filterTipo || item.tipo === filterTipo
    return matchesSearch && matchesTipo
  })

  const tiposOptions = [
    { value: '', label: 'Todos los tipos' },
    { value: 'Kraft', label: 'Kraft' },
    { value: 'Test', label: 'Test' },
    { value: 'Medium', label: 'Medium' },
    { value: 'White Top', label: 'White Top' },
    { value: 'Corrugado', label: 'Corrugado' },
  ]

  const columns = [
    {
      header: 'Nombre',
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
        <Badge variant="primary" size="sm">
          {value}
        </Badge>
      ),
    },
    {
      header: 'Gramaje',
      accessor: 'gramaje',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900">{formatNumber(value, 0)} g/m²</span>
      ),
    },
    {
      header: 'Ancho',
      accessor: 'ancho',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900">{formatNumber(value, 2)} m</span>
      ),
    },
    {
      header: 'Precio',
      accessor: 'precio_kg',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900 font-medium">
          ${formatNumber(value, 2)}/kg
        </span>
      ),
    },
    {
      header: 'Estado',
      accessor: 'activo',
      render: (value) =>
        value ? (
          <Badge variant="success" size="sm">
            <CheckCircle className="w-3 h-3 mr-1" />
            Activo
          </Badge>
        ) : (
          <Badge variant="danger" size="sm">
            <AlertCircle className="w-3 h-3 mr-1" />
            Inactivo
          </Badge>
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
    return <PageLoader message="Cargando materias primas..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Materias Primas</h1>
          <p className="text-gray-600 mt-1">
            Gestiona las materias primas para producción
          </p>
        </div>
        <Button
          icon={Plus}
          onClick={() => {
            setSelectedItem(null)
            setIsModalOpen(true)
          }}
        >
          Nueva Materia Prima
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Input
              icon={Search}
              placeholder="Buscar por nombre o tipo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select
            options={tiposOptions}
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            placeholder="Filtrar por tipo"
          />
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {filteredData.length} de {materiasPrimas.length} materias
          primas
        </p>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <Table columns={columns} data={filteredData} sortable />
      </Card>

      {/* Create/Edit Modal */}
      <ProductoFormModal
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
          ¿Está seguro de que desea eliminar la materia prima{' '}
          <strong>{selectedItem?.nombre}</strong>? Esta acción no se puede
          deshacer.
        </p>
      </Modal>
    </div>
  )
}

// Form Modal Component
const ProductoFormModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    codigo: '',
    tipo: '',
    gramaje: '',
    ancho: '',
    precio_kg: '',
    activo: true,
  })

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    } else {
      setFormData({
        nombre: '',
        codigo: '',
        tipo: '',
        gramaje: '',
        ancho: '',
        precio_kg: '',
        activo: true,
      })
    }
  }, [initialData])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  const tiposOptions = [
    { value: 'Kraft', label: 'Kraft' },
    { value: 'Test', label: 'Test' },
    { value: 'Medium', label: 'Medium' },
    { value: 'White Top', label: 'White Top' },
    { value: 'Corrugado', label: 'Corrugado' },
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar Materia Prima' : 'Nueva Materia Prima'}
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

        <Select
          label="Tipo"
          required
          options={tiposOptions}
          value={formData.tipo}
          onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Gramaje (g/m²)"
            type="number"
            step="0.01"
            required
            value={formData.gramaje}
            onChange={(e) =>
              setFormData({ ...formData, gramaje: e.target.value })
            }
          />

          <Input
            label="Ancho (m)"
            type="number"
            step="0.01"
            required
            value={formData.ancho}
            onChange={(e) =>
              setFormData({ ...formData, ancho: e.target.value })
            }
          />
        </div>

        <Input
          label="Precio por kg"
          type="number"
          step="0.01"
          required
          value={formData.precio_kg}
          onChange={(e) =>
            setFormData({ ...formData, precio_kg: e.target.value })
          }
        />

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="activo"
            checked={formData.activo}
            onChange={(e) =>
              setFormData({ ...formData, activo: e.target.checked })
            }
            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus-ring"
          />
          <label htmlFor="activo" className="text-sm font-medium text-gray-700">
            Materia prima activa
          </label>
        </div>
      </form>
    </Modal>
  )
}

export default ProductosList
