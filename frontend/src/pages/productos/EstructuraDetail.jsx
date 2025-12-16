import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Box,
  Ruler,
  Layers,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
} from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { Select } from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import { PageLoader } from '../../components/common/Loading'
import { productosAPI } from '../../api/axios'
import { formatNumber } from '../../utils/formatters'
import toast from 'react-hot-toast'

const EstructuraDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [estructura, setEstructura] = useState(null)
  const [materiasPrimas, setMateriasPrimas] = useState([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(id === 'nueva')

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      setLoading(true)

      // Load materias primas
      const mpResponse = await productosAPI.getMateriasPrimas()
      setMateriasPrimas(mpResponse.data.results || mpResponse.data || [])

      if (id !== 'nueva') {
        const response = await productosAPI.getEstructura(id)
        setEstructura(response.data)
      } else {
        // Nueva estructura
        setEstructura({
          nombre: '',
          codigo: '',
          largo: '',
          ancho: '',
          alto: '',
          capas: [],
        })
      }
    } catch (error) {
      toast.error('Error al cargar datos')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const calcularAreaDesarrollo = () => {
    if (!estructura) return 0
    const { largo, ancho, alto } = estructura
    if (!largo || !ancho || !alto) return 0

    const l = parseFloat(largo) / 100 // cm to m
    const a = parseFloat(ancho) / 100
    const h = parseFloat(alto) / 100

    return (l + a) * 2 * (a + h)
  }

  const calcularPesoTotal = () => {
    if (!estructura?.capas) return 0
    const area = calcularAreaDesarrollo()

    return estructura.capas.reduce((total, capa) => {
      const mp = materiasPrimas.find((m) => m.id === capa.materia_prima_id)
      if (!mp) return total
      const gramaje = parseFloat(mp.gramaje) || 0
      return total + area * gramaje / 1000 // g/m² to kg
    }, 0)
  }

  const handleSave = async () => {
    try {
      if (!estructura.nombre || !estructura.largo || !estructura.ancho || !estructura.alto) {
        toast.error('Complete todos los campos requeridos')
        return
      }

      if (id === 'nueva') {
        await productosAPI.createEstructura(estructura)
        toast.success('Estructura creada correctamente')
        navigate('/productos/estructuras')
      } else {
        await productosAPI.updateEstructura(id, estructura)
        toast.success('Estructura actualizada correctamente')
        setIsEditing(false)
      }
    } catch (error) {
      toast.error('Error al guardar estructura')
      console.error(error)
    }
  }

  const addCapa = () => {
    setEstructura({
      ...estructura,
      capas: [
        ...estructura.capas,
        {
          orden: estructura.capas.length + 1,
          materia_prima_id: '',
          tipo: 'liner',
        },
      ],
    })
  }

  const removeCapa = (index) => {
    const newCapas = estructura.capas.filter((_, i) => i !== index)
    // Reorder
    const reordered = newCapas.map((capa, i) => ({
      ...capa,
      orden: i + 1,
    }))
    setEstructura({ ...estructura, capas: reordered })
  }

  const updateCapa = (index, field, value) => {
    const newCapas = [...estructura.capas]
    newCapas[index] = { ...newCapas[index], [field]: value }
    setEstructura({ ...estructura, capas: newCapas })
  }

  if (loading) {
    return <PageLoader message="Cargando estructura..." />
  }

  if (!estructura) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Estructura no encontrada</p>
      </div>
    )
  }

  const tipoCapaColors = {
    liner: 'bg-blue-100 text-blue-800 border-blue-300',
    medium: 'bg-green-100 text-green-800 border-green-300',
    corrugate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/productos/estructuras">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {id === 'nueva' ? 'Nueva Estructura' : estructura.nombre}
            </h1>
            <p className="text-gray-600 mt-1">
              {id === 'nueva'
                ? 'Crea una nueva estructura de caja'
                : 'Detalles de la estructura'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button variant="secondary" icon={X} onClick={() => setIsEditing(false)}>
                Cancelar
              </Button>
              <Button icon={Save} onClick={handleSave}>
                Guardar
              </Button>
            </>
          ) : (
            <Button icon={Edit2} onClick={() => setIsEditing(true)}>
              Editar
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Basic Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic Information */}
          <Card title="Información Básica">
            <div className="space-y-4">
              <Input
                label="Nombre"
                required
                disabled={!isEditing}
                value={estructura.nombre}
                onChange={(e) =>
                  setEstructura({ ...estructura, nombre: e.target.value })
                }
              />

              <Input
                label="Código"
                disabled={!isEditing}
                value={estructura.codigo || ''}
                onChange={(e) =>
                  setEstructura({ ...estructura, codigo: e.target.value })
                }
              />
            </div>
          </Card>

          {/* Dimensions */}
          <Card title="Dimensiones" subtitle="En centímetros">
            <div className="space-y-4">
              <Input
                label="Largo (cm)"
                type="number"
                step="0.1"
                required
                disabled={!isEditing}
                value={estructura.largo}
                onChange={(e) =>
                  setEstructura({ ...estructura, largo: e.target.value })
                }
              />

              <Input
                label="Ancho (cm)"
                type="number"
                step="0.1"
                required
                disabled={!isEditing}
                value={estructura.ancho}
                onChange={(e) =>
                  setEstructura({ ...estructura, ancho: e.target.value })
                }
              />

              <Input
                label="Alto (cm)"
                type="number"
                step="0.1"
                required
                disabled={!isEditing}
                value={estructura.alto}
                onChange={(e) =>
                  setEstructura({ ...estructura, alto: e.target.value })
                }
              />
            </div>
          </Card>

          {/* Calculated Values */}
          <Card title="Valores Calculados">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">
                  Área de Desarrollo
                </span>
                <span className="text-lg font-bold text-blue-600">
                  {formatNumber(calcularAreaDesarrollo(), 4)} m²
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">
                  Peso Estimado
                </span>
                <span className="text-lg font-bold text-green-600">
                  {formatNumber(calcularPesoTotal(), 3)} kg
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">
                  Número de Capas
                </span>
                <span className="text-lg font-bold text-purple-600">
                  {estructura.capas?.length || 0}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Layers */}
        <div className="lg:col-span-2">
          <Card
            title="Configuración de Capas"
            subtitle="Define las capas de la estructura"
            action={
              isEditing && (
                <Button size="sm" icon={Plus} onClick={addCapa}>
                  Agregar Capa
                </Button>
              )
            }
          >
            {estructura.capas && estructura.capas.length > 0 ? (
              <div className="space-y-3">
                {estructura.capas.map((capa, index) => {
                  const mp = materiasPrimas.find(
                    (m) => m.id === capa.materia_prima_id
                  )

                  return (
                    <div
                      key={index}
                      className={`p-4 border-2 rounded-lg ${
                        tipoCapaColors[capa.tipo] || 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Order Number */}
                        <div className="flex-shrink-0 w-10 h-10 bg-white rounded-lg flex items-center justify-center font-bold text-gray-700 shadow-sm">
                          {capa.orden}
                        </div>

                        {/* Capa Details */}
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <Select
                              label="Materia Prima"
                              required
                              disabled={!isEditing}
                              value={capa.materia_prima_id}
                              onChange={(e) =>
                                updateCapa(index, 'materia_prima_id', e.target.value)
                              }
                              options={materiasPrimas.map((m) => ({
                                value: m.id,
                                label: `${m.nombre} - ${m.gramaje}g/m²`,
                              }))}
                            />

                            <Select
                              label="Tipo de Capa"
                              required
                              disabled={!isEditing}
                              value={capa.tipo}
                              onChange={(e) => updateCapa(index, 'tipo', e.target.value)}
                              options={[
                                { value: 'liner', label: 'Liner' },
                                { value: 'medium', label: 'Medium' },
                                { value: 'corrugate', label: 'Corrugado' },
                              ]}
                            />
                          </div>

                          {/* Material Info */}
                          {mp && (
                            <div className="flex items-center gap-4 text-sm text-gray-600 bg-white bg-opacity-50 rounded p-2">
                              <span>
                                <strong>Tipo:</strong> {mp.tipo}
                              </span>
                              <span>
                                <strong>Gramaje:</strong> {mp.gramaje} g/m²
                              </span>
                              <span>
                                <strong>Ancho:</strong> {formatNumber(mp.ancho, 2)} m
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Delete Button */}
                        {isEditing && (
                          <button
                            onClick={() => removeCapa(index)}
                            className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar capa"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Layers className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay capas definidas
                </h3>
                <p className="text-gray-500 mb-4">
                  Agrega capas para definir la estructura de la caja
                </p>
                {isEditing && (
                  <Button icon={Plus} onClick={addCapa}>
                    Agregar Primera Capa
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default EstructuraDetail
