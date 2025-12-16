import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Warehouse,
  Factory,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
} from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import BarChart from '../components/charts/BarChart'
import LineChart from '../components/charts/LineChart'
import { produccionAPI, inventarioAPI } from '../api/axios'
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '../utils/formatters'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [ordenesPrioritarias, setOrdenesPrioritarias] = useState([])
  const [inventarioBajo, setInventarioBajo] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load statistics
      const statsResponse = await produccionAPI.getEstadisticas()
      setStats(statsResponse.data)

      // Load priority orders
      const ordenesResponse = await produccionAPI.getOrdenes({ prioridad: 'alta', limit: 5 })
      setOrdenesPrioritarias(ordenesResponse.data.results || [])

      // Load low stock items
      const inventarioResponse = await inventarioAPI.getBajoStock()
      setInventarioBajo(inventarioResponse.data.slice(0, 5) || [])
    } catch (error) {
      toast.error('Error al cargar datos del dashboard')
    } finally {
      setLoading(false)
    }
  }

  // Mock data for charts
  const ordenesChartData = [
    { name: 'Ene', pendiente: 12, en_proceso: 8, completado: 25 },
    { name: 'Feb', pendiente: 15, en_proceso: 10, completado: 30 },
    { name: 'Mar', pendiente: 10, en_proceso: 12, completado: 28 },
    { name: 'Abr', pendiente: 18, en_proceso: 15, completado: 35 },
    { name: 'May', pendiente: 14, en_proceso: 11, completado: 32 },
    { name: 'Jun', pendiente: 16, en_proceso: 13, completado: 38 },
  ]

  const consumoChartData = [
    { name: 'Kraft', cantidad: 2400 },
    { name: 'Test', cantidad: 1800 },
    { name: 'Medium', cantidad: 2200 },
    { name: 'White Top', cantidad: 1500 },
    { name: 'Corrugado', cantidad: 2800 },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="loading-spinner w-16 h-16" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Dashboard</h1>
        <p className="text-secondary-600 mt-1">
          Bienvenido al sistema de gestión de producción de cajas de cartón
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Órdenes Activas</p>
              <p className="text-3xl font-bold mt-2">{stats?.ordenes_activas || 24}</p>
              <p className="text-blue-100 text-xs mt-2">+12% vs mes anterior</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <Factory className="w-8 h-8" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Producción Mensual</p>
              <p className="text-3xl font-bold mt-2">{stats?.produccion_mes || '15,234'}</p>
              <p className="text-green-100 text-xs mt-2">cajas producidas</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <TrendingUp className="w-8 h-8" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-medium">Inventario Bajo</p>
              <p className="text-3xl font-bold mt-2">{stats?.inventario_bajo || 8}</p>
              <p className="text-yellow-100 text-xs mt-2">materiales en alerta</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <AlertTriangle className="w-8 h-8" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Materias Primas</p>
              <p className="text-3xl font-bold mt-2">{stats?.total_materias || 45}</p>
              <p className="text-purple-100 text-xs mt-2">tipos diferentes</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <Package className="w-8 h-8" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders Chart */}
        <Card title="Órdenes por Estado" subtitle="Últimos 6 meses">
          <BarChart
            data={ordenesChartData}
            dataKeys={['pendiente', 'en_proceso', 'completado']}
            colors={['#f59e0b', '#3b82f6', '#10b981']}
            height={300}
          />
        </Card>

        {/* Consumption Chart */}
        <Card title="Consumo de Materias Primas" subtitle="Este mes (kg)">
          <BarChart
            data={consumoChartData}
            dataKeys={['cantidad']}
            colors={['#8b5cf6']}
            height={300}
          />
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Orders */}
        <Card
          title="Órdenes Prioritarias"
          subtitle="Requieren atención inmediata"
          actions={
            <Link to="/produccion">
              <Button variant="ghost" size="sm">
                Ver todas
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          }
        >
          <div className="space-y-3">
            {ordenesPrioritarias.length > 0 ? (
              ordenesPrioritarias.map((orden) => (
                <div
                  key={orden.id}
                  className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-secondary-900">
                        Orden #{orden.numero_orden}
                      </p>
                      <Badge variant={getStatusColor(orden.estado)}>
                        {getStatusLabel(orden.estado)}
                      </Badge>
                    </div>
                    <p className="text-sm text-secondary-600 mt-1">
                      {orden.cliente_nombre} - {orden.cantidad} unidades
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-secondary-900">
                      {formatCurrency(orden.costo_total)}
                    </p>
                    <p className="text-xs text-secondary-500">
                      {formatDate(orden.fecha_entrega)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-secondary-500">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay órdenes prioritarias</p>
              </div>
            )}
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card
          title="Alertas de Inventario"
          subtitle="Materiales con stock bajo"
          actions={
            <Link to="/inventario">
              <Button variant="ghost" size="sm">
                Ver inventario
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          }
        >
          <div className="space-y-3">
            {inventarioBajo.length > 0 ? (
              inventarioBajo.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-yellow-500 p-2 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-secondary-900">
                        {item.materia_prima_nombre}
                      </p>
                      <p className="text-sm text-secondary-600">
                        Lote: {item.lote}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-yellow-600">
                      {item.stock} kg
                    </p>
                    <p className="text-xs text-secondary-500">
                      Mín: {item.stock_minimo} kg
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-secondary-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50 text-green-500" />
                <p>Todo el inventario está en buen estado</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
