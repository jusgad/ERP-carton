import { useState, useEffect } from 'react'
import { Plus, Search, User, Building, Mail, Phone, MapPin } from 'lucide-react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import { clientesAPI } from '../../api/axios'
import { formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

const Clientes = () => {
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTipo, setFilterTipo] = useState('todos')
  const [showModal, setShowModal] = useState(false)
  const [selectedCliente, setSelectedCliente] = useState(null)

  useEffect(() => {
    loadClientes()
  }, [filterTipo])

  const loadClientes = async () => {
    try {
      setLoading(true)
      const params = filterTipo !== 'todos' ? { tipo: filterTipo } : {}
      const response = await clientesAPI.getAll(params)
      setClientes(response.data.results || response.data || [])
    } catch (error) {
      toast.error('Error al cargar clientes')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (data) => {
    try {
      if (selectedCliente) {
        await clientesAPI.update(selectedCliente.id, data)
        toast.success('Cliente actualizado exitosamente')
      } else {
        await clientesAPI.create(data)
        toast.success('Cliente creado exitosamente')
      }
      loadClientes()
      setShowModal(false)
      setSelectedCliente(null)
    } catch (error) {
      toast.error('Error al guardar cliente')
    }
  }

  const columns = [
    {
      header: 'Cliente',
      accessor: 'nombre',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${
            row.tipo === 'cliente' ? 'bg-blue-100' : 'bg-green-100'
          }`}>
            {row.tipo === 'cliente' ? (
              <User className={`w-5 h-5 ${
                row.tipo === 'cliente' ? 'text-blue-600' : 'text-green-600'
              }`} />
            ) : (
              <Building className={`w-5 h-5 ${
                row.tipo === 'cliente' ? 'text-blue-600' : 'text-green-600'
              }`} />
            )}
          </div>
          <div>
            <p className="font-medium text-secondary-900">{value}</p>
            <p className="text-xs text-secondary-500">{row.razon_social || 'Sin razón social'}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Tipo',
      accessor: 'tipo',
      sortable: true,
      render: (value) => (
        <Badge variant={value === 'cliente' ? 'primary' : 'success'}>
          {value === 'cliente' ? 'Cliente' : 'Proveedor'}
        </Badge>
      ),
    },
    {
      header: 'RFC/NIT',
      accessor: 'rfc',
      render: (value) => value || '-',
    },
    {
      header: 'Contacto',
      accessor: 'email',
      render: (value, row) => (
        <div>
          <div className="flex items-center space-x-2 text-sm">
            <Mail className="w-4 h-4 text-secondary-400" />
            <span className="text-secondary-700">{value || '-'}</span>
          </div>
          {row.telefono && (
            <div className="flex items-center space-x-2 text-sm mt-1">
              <Phone className="w-4 h-4 text-secondary-400" />
              <span className="text-secondary-700">{row.telefono}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Dirección',
      accessor: 'direccion',
      render: (value) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-secondary-400 flex-shrink-0" />
          <span className="text-sm text-secondary-700 line-clamp-2">
            {value || 'Sin dirección'}
          </span>
        </div>
      ),
    },
    {
      header: 'Fecha Registro',
      accessor: 'fecha_registro',
      sortable: true,
      render: (value) => formatDate(value),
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

  const filteredClientes = clientes.filter((cliente) =>
    cliente.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.razon_social?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.rfc?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: clientes.length,
    clientes: clientes.filter((c) => c.tipo === 'cliente').length,
    proveedores: clientes.filter((c) => c.tipo === 'proveedor').length,
    activos: clientes.filter((c) => c.activo).length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Clientes y Proveedores</h1>
          <p className="text-secondary-600 mt-1">
            Gestión de clientes y proveedores
          </p>
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>
          Nuevo Registro
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card padding={false} hover onClick={() => setFilterTipo('todos')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Total Registros</p>
            <p className="text-3xl font-bold text-secondary-900 mt-2">{stats.total}</p>
          </div>
        </Card>

        <Card padding={false} hover onClick={() => setFilterTipo('cliente')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Clientes</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.clientes}</p>
          </div>
        </Card>

        <Card padding={false} hover onClick={() => setFilterTipo('proveedor')}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Proveedores</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.proveedores}</p>
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6">
            <p className="text-sm text-secondary-600">Activos</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">{stats.activos}</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Buscar por nombre, razón social o RFC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={filteredClientes}
          loading={loading}
          sortable
          onRowClick={(row) => {
            setSelectedCliente(row)
            setShowModal(true)
          }}
        />
      </Card>

      {/* Modal - Crear/Editar Cliente */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setSelectedCliente(null)
        }}
        title={selectedCliente ? 'Editar Registro' : 'Nuevo Registro'}
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setShowModal(false)
                setSelectedCliente(null)
              }}
            >
              Cancelar
            </Button>
            <Button onClick={() => handleSave({})}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Tipo
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="tipo"
                    value="cliente"
                    defaultChecked={!selectedCliente || selectedCliente.tipo === 'cliente'}
                    className="focus-ring"
                  />
                  <span>Cliente</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="tipo"
                    value="proveedor"
                    defaultChecked={selectedCliente?.tipo === 'proveedor'}
                    className="focus-ring"
                  />
                  <span>Proveedor</span>
                </label>
              </div>
            </div>

            <Input
              label="Nombre"
              placeholder="Nombre completo"
              defaultValue={selectedCliente?.nombre}
              required
            />

            <Input
              label="Razón Social"
              placeholder="Razón social"
              defaultValue={selectedCliente?.razon_social}
            />

            <Input
              label="RFC/NIT"
              placeholder="RFC o NIT"
              defaultValue={selectedCliente?.rfc}
            />

            <Input
              label="Teléfono"
              placeholder="Número de teléfono"
              defaultValue={selectedCliente?.telefono}
            />

            <Input
              label="Email"
              type="email"
              placeholder="correo@ejemplo.com"
              defaultValue={selectedCliente?.email}
            />

            <Input
              label="Ciudad"
              placeholder="Ciudad"
              defaultValue={selectedCliente?.ciudad}
            />

            <div className="col-span-2">
              <Input
                label="Dirección"
                placeholder="Dirección completa"
                defaultValue={selectedCliente?.direccion}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Clientes
