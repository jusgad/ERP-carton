import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, User, Box } from 'lucide-react'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { useAuthStore } from '../context/useStore'
import toast from 'react-hot-toast'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await login({ username, password })
      if (result.success) {
        toast.success('Bienvenido al sistema')
        navigate('/')
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-lg mb-4">
            <Box className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">ERP Cajas</h1>
          <p className="text-primary-100">Sistema de Gestión de Producción</p>
          <p className="text-primary-200 text-sm mt-1">Cartón Corrugado</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-in">
          <h2 className="text-2xl font-bold text-secondary-900 mb-6">Iniciar Sesión</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Usuario"
              icon={User}
              type="text"
              placeholder="Ingrese su usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <Input
              label="Contraseña"
              icon={Lock}
              type="password"
              placeholder="Ingrese su contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus-ring"
                />
                <span className="text-sm text-secondary-600">Recordarme</span>
              </label>
              <a
                href="#"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                ¿Olvidó su contraseña?
              </a>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
              disabled={loading}
            >
              Iniciar Sesión
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800 font-medium mb-2">Credenciales de prueba:</p>
            <p className="text-xs text-blue-700">Usuario: admin</p>
            <p className="text-xs text-blue-700">Contraseña: admin123</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-primary-100 text-sm animate-fade-in">
          <p>© 2025 ERP Cajas de Cartón. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  )
}

export default Login
