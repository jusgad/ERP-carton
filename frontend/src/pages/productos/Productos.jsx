import { useState, useEffect } from 'react'
import { Plus, Search, Package, Layers } from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import { productosAPI } from '../../api/axios'
import { formatNumber } from '../../utils/formatters'
import toast from 'react-hot-toast'

const Productos = () => {
  const [activeTab, setActiveTab] = useState('materias-primas')
  const [materiasPrimas, setMateriasPrimas] = useState([])
  const [estructuras, setEstructuras] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    loadProductos()
  }, [activeTab])

  const loadProductos = async () => {
    try {
      setLoading(true)
      if (activeTab === 'materias-primas') {
        const response = await productosAPI.getMateriasPrimas()
        setMateriasPrimas(response.data)
      } else {
        const response = await productosAPI.getEstructuras()
        setEstructuras(response.data)
      }
    } catch (error) {
      toast.error('Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  const materiasPrimasColumns = [
    {
      header: 'Código',
      accessor: 'codigo',
      sortable: true,
    },
    {
      header: 'Nombre',
      accessor: 'nombre',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium text-secondary-900">{value}</p>
          <p className="text-xs text-secondary-500">{row.tipo}</p>
        </div>
      ),
    },
    {
      header: 'Gramaje',
      accessor: 'gramaje',
      sortable: true,
      render: (value) => `${formatNumber(value, 0)} g/m²`,
    },
    {
      header: 'Ancho',
      accessor: 'ancho_bobina',
      sortable: true,
      render: (value) => value ? `${formatNumber(value, 0)} mm` : '-',
    },
    {
      header: 'Costo',
      accessor: 'costo_por_kg',
      sortable: true,
      render: (value) => `$${formatNumber(value, 2)}/kg`,
    },
    {
      header: 'Estado',
      accessor: 'activo',
      render: (value) => (
        <Badge variant={value ? 'success' : 'danger'}>
          {value ? 'Activo' : 'Inactivo'}
        </Badge>
      ),
    },
  ]

  const estructurasColumns = [
    {
      header: 'Código',
      accessor: 'codigo',
      sortable: true,
    },
    {
      header: 'Nombre',
      accessor: 'nombre',
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium text-secondary-900">{value}</p>
          <p className="text-xs text-secondary-500">{row.descripcion}</p>
        </div>
      ),
    },
    {
      header: 'Capas',
      accessor: 'numero_capas',
      render: (value, row) => (
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-primary-600" />
          <span className="font-medium">{value} capas</span>
        </div>
      ),
    },
    {
      header: 'Gramaje Total',
      accessor: 'gramaje_total',
      sortable: true,
      render: (value) => `${formatNumber(value, 0)} g/m²`,
    },
    {
      header: 'Costo/m²',
      accessor: 'costo_por_m2',
      sortable: true,
      render: (value) => `$${formatNumber(value, 4)}`,
    },
    {
      header: 'Estado',
      accessor: 'activo',
      render: (value) => (
        <Badge variant={value ? 'success' : 'danger'}>
          {value ? 'Activo' : 'Inactivo'}
        </Badge>
      ),
    },
  ]

  const filteredMateriasPrimas = materiasPrimas.filter((item) =>
    item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredEstructuras = estructuras.filter((item) =>
    item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Productos</h1>
          <p className="text-secondary-600 mt-1">
            Gestión de materias primas y estructuras de cajas
          </p>
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>
          Nuevo {activeTab === 'materias-primas' ? 'Material' : 'Estructura'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-secondary-200">
        <button
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'materias-primas'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-secondary-600 hover:text-secondary-900'
          }`}
          onClick={() => setActiveTab('materias-primas')}
        >
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5" />
            <span>Materias Primas</span>
          </div>
        </button>
        <button
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'estructuras'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-secondary-600 hover:text-secondary-900'
          }`}
          onClick={() => setActiveTab('estructuras')}
        >
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5" />
            <span>Estructuras</span>
          </div>
        </button>
      </div>

      {/* Search and Filters */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Buscar por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        {activeTab === 'materias-primas' ? (
          <Table
            columns={materiasPrimasColumns}
            data={filteredMateriasPrimas}
            loading={loading}
            sortable
            onRowClick={(row) => {
              setSelectedItem(row)
              setShowModal(true)
            }}
          />
        ) : (
          <Table
            columns={estructurasColumns}
            data={filteredEstructuras}
            loading={loading}
            sortable
            onRowClick={(row) => {
              setSelectedItem(row)
              setShowModal(true)
            }}
          />
        )}
      </Card>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setSelectedItem(null)
        }}
        title={
          selectedItem
            ? `Editar ${activeTab === 'materias-primas' ? 'Material' : 'Estructura'}`
            : `Nuevo ${activeTab === 'materias-primas' ? 'Material' : 'Estructura'}`
        }
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button>Guardar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-secondary-600">
            Formulario de {activeTab === 'materias-primas' ? 'materia prima' : 'estructura'}
          </p>
          {/* Form fields would go here */}
        </div>
      </Modal>
    </div>
  )
}

export default Productos
