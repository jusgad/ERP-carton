import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Box,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  Layers,
  Ruler,
} from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { PageLoader, CardSkeleton } from '../../components/common/Loading'
import { productosAPI } from '../../api/axios'
import { formatNumber } from '../../utils/formatters'
import toast from 'react-hot-toast'

const EstructurasList = () => {
  const [estructuras, setEstructuras] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadEstructuras()
  }, [])

  const loadEstructuras = async () => {
    try {
      setLoading(true)
      const response = await productosAPI.getEstructuras()
      setEstructuras(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar estructuras')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      await productosAPI.deleteEstructura(selectedItem.id)
      toast.success('Estructura eliminada correctamente')
      loadEstructuras()
      setIsDeleteModalOpen(false)
      setSelectedItem(null)
    } catch (error) {
      toast.error('Error al eliminar estructura')
    }
  }

  const filteredData = estructuras.filter(
    (item) =>
      item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.codigo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <PageLoader message="Cargando estructuras..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Estructuras de Cajas
          </h1>
          <p className="text-gray-600 mt-1">
            Gestiona las estructuras y configuraciones de cajas
          </p>
        </div>
        <Link to="/productos/estructura/nueva">
          <Button icon={Plus}>Nueva Estructura</Button>
        </Link>
      </div>

      {/* Search */}
      <Card>
        <Input
          icon={Search}
          placeholder="Buscar estructuras por nombre o código..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {filteredData.length} de {estructuras.length} estructuras
        </p>
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.map((estructura) => (
          <EstructuraCard
            key={estructura.id}
            estructura={estructura}
            onView={() => navigate(`/productos/estructura/${estructura.id}`)}
            onEdit={() => navigate(`/productos/estructura/${estructura.id}/editar`)}
            onDelete={() => {
              setSelectedItem(estructura)
              setIsDeleteModalOpen(true)
            }}
          />
        ))}

        {filteredData.length === 0 && (
          <div className="col-span-full">
            <Card>
              <div className="text-center py-12">
                <Box className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No se encontraron estructuras
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm
                    ? 'Intenta con otros términos de búsqueda'
                    : 'Crea tu primera estructura de caja'}
                </p>
                <Link to="/productos/estructura/nueva">
                  <Button icon={Plus}>Crear Estructura</Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </div>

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
          ¿Está seguro de que desea eliminar la estructura{' '}
          <strong>{selectedItem?.nombre}</strong>? Esta acción no se puede
          deshacer y afectará las órdenes de producción relacionadas.
        </p>
      </Modal>
    </div>
  )
}

// Estructura Card Component
const EstructuraCard = ({ estructura, onView, onEdit, onDelete }) => {
  const calcularAreaDesarrollo = () => {
    const { largo, ancho, alto } = estructura
    if (!largo || !ancho || !alto) return 0
    return (
      (parseFloat(largo) + parseFloat(ancho)) *
      2 *
      (parseFloat(ancho) + parseFloat(alto))
    )
  }

  return (
    <div className="card group hover:shadow-lg transition-all duration-300 cursor-pointer">
      <div onClick={onView}>
        {/* Header with Icon */}
        <div className="flex items-start justify-between mb-4">
          <div className="bg-primary-100 p-3 rounded-lg group-hover:bg-primary-200 transition-colors">
            <Box className="w-6 h-6 text-primary-600" />
          </div>
          <Badge variant="primary" size="sm">
            {estructura.codigo || 'Sin código'}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
          {estructura.nombre}
        </h3>

        {/* Dimensions */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Ruler className="w-4 h-4 mr-2" />
            <span>
              {formatNumber(estructura.largo, 0)} x{' '}
              {formatNumber(estructura.ancho, 0)} x{' '}
              {formatNumber(estructura.alto, 0)} cm
            </span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Layers className="w-4 h-4 mr-2" />
            <span>{estructura.num_capas || 0} capas</span>
          </div>
        </div>

        {/* Area */}
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <p className="text-xs text-gray-600 mb-1">Área de desarrollo</p>
          <p className="text-xl font-bold text-gray-900">
            {formatNumber(calcularAreaDesarrollo(), 2)} m²
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
        <button
          onClick={onView}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Eye className="w-4 h-4" />
          Ver
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit()
          }}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
        >
          <Edit2 className="w-4 h-4" />
          Editar
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Eliminar
        </button>
      </div>
    </div>
  )
}

export default EstructurasList
