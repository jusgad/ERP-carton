import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor para agregar token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor para manejar errores de auth
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/token/refresh/`, {
          refresh: refreshToken,
        });

        const newToken = response.data.access;
        localStorage.setItem('token', newToken);
        localStorage.setItem('access_token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Endpoints organized by module
export const productosAPI = {
  getMateriasPrimas: (params) => axiosInstance.get('/productos/materias-primas/', { params }),
  getMateriaPrima: (id) => axiosInstance.get(`/productos/materias-primas/${id}/`),
  createMateriaPrima: (data) => axiosInstance.post('/productos/materias-primas/', data),
  updateMateriaPrima: (id, data) => axiosInstance.put(`/productos/materias-primas/${id}/`, data),
  deleteMateriaPrima: (id) => axiosInstance.delete(`/productos/materias-primas/${id}/`),

  getEstructuras: (params) => axiosInstance.get('/productos/estructuras/', { params }),
  getEstructura: (id) => axiosInstance.get(`/productos/estructuras/${id}/`),
  createEstructura: (data) => axiosInstance.post('/productos/estructuras/', data),
  updateEstructura: (id, data) => axiosInstance.put(`/productos/estructuras/${id}/`, data),
  deleteEstructura: (id) => axiosInstance.delete(`/productos/estructuras/${id}/`),

  getHerramientas: (params) => axiosInstance.get('/productos/herramientas/', { params }),
  getHerramienta: (id) => axiosInstance.get(`/productos/herramientas/${id}/`),
  createHerramienta: (data) => axiosInstance.post('/productos/herramientas/', data),
  updateHerramienta: (id, data) => axiosInstance.put(`/productos/herramientas/${id}/`, data),
  deleteHerramienta: (id) => axiosInstance.delete(`/productos/herramientas/${id}/`),
};

export const inventarioAPI = {
  getStock: (params) => axiosInstance.get('/inventario/stock/', { params }),
  getStockItem: (id) => axiosInstance.get(`/inventario/stock/${id}/`),
  createStock: (data) => axiosInstance.post('/inventario/stock/', data),
  updateStock: (id, data) => axiosInstance.put(`/inventario/stock/${id}/`, data),
  getBajoStock: () => axiosInstance.get('/inventario/stock/bajo-stock/'),

  getMovimientos: (params) => axiosInstance.get('/inventario/movimientos/', { params }),
  getMovimiento: (id) => axiosInstance.get(`/inventario/movimientos/${id}/`),
  createMovimiento: (data) => axiosInstance.post('/inventario/movimientos/', data),
};

export const produccionAPI = {
  getOrdenes: (params) => axiosInstance.get('/produccion/ordenes/', { params }),
  getOrden: (id) => axiosInstance.get(`/produccion/ordenes/${id}/`),
  createOrden: (data) => axiosInstance.post('/produccion/ordenes/', data),
  updateOrden: (id, data) => axiosInstance.put(`/produccion/ordenes/${id}/`, data),
  deleteOrden: (id) => axiosInstance.delete(`/produccion/ordenes/${id}/`),
  iniciarProduccion: (id) => axiosInstance.post(`/produccion/ordenes/${id}/iniciar/`),
  pausarProduccion: (id) => axiosInstance.post(`/produccion/ordenes/${id}/pausar/`),
  finalizarProduccion: (id) => axiosInstance.post(`/produccion/ordenes/${id}/finalizar/`),
  getEstadisticas: () => axiosInstance.get('/produccion/estadisticas/'),

  getConsumos: (ordenId) => axiosInstance.get(`/produccion/ordenes/${ordenId}/consumos/`),
  registrarConsumo: (data) => axiosInstance.post('/produccion/consumos/', data),

  cotizar: (data) => axiosInstance.post('/produccion/cotizar/', data),
};

export const clientesAPI = {
  getClientes: (params) => axiosInstance.get('/clientes/clientes/', { params }),
  getCliente: (id) => axiosInstance.get(`/clientes/clientes/${id}/`),
  createCliente: (data) => axiosInstance.post('/clientes/clientes/', data),
  updateCliente: (id, data) => axiosInstance.put(`/clientes/clientes/${id}/`, data),
  deleteCliente: (id) => axiosInstance.delete(`/clientes/clientes/${id}/`),

  getProveedores: (params) => axiosInstance.get('/clientes/proveedores/', { params }),
  getProveedor: (id) => axiosInstance.get(`/clientes/proveedores/${id}/`),
  createProveedor: (data) => axiosInstance.post('/clientes/proveedores/', data),
  updateProveedor: (id, data) => axiosInstance.put(`/clientes/proveedores/${id}/`, data),
  deleteProveedor: (id) => axiosInstance.delete(`/clientes/proveedores/${id}/`),
};

export const authAPI = {
  login: (credentials) => axiosInstance.post('/token/', credentials),
  refresh: (refreshToken) => axiosInstance.post('/token/refresh/', { refresh: refreshToken }),
  logout: () => axiosInstance.post('/logout/'),
};

export default axiosInstance;
