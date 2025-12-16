# ERP para Fabricación de Cajas de Cartón Corrugado

Sistema ERP modular diseñado específicamente para empresas de fabricación de cajas de cartón corrugado y embalajes.

## Características Principales

- **Gestión de Productos y Estructuras**: Define estructuras complejas de cajas con múltiples capas de cartón
- **Inventario con Trazabilidad**: Control completo de materias primas con trazabilidad por lote/bobina
- **Cálculo de Consumos**: Cálculo automático de m² de cartón necesarios incluyendo factor de merma
- **Órdenes de Trabajo**: Gestión completa del ciclo de producción
- **API RESTful**: Arquitectura desacoplada con Django REST Framework
- **Portable**: Diseñado para funcionar tanto en entornos locales como en la nube

## Stack Tecnológico

### Backend
- **Framework**: Django 5.0 + Django REST Framework
- **Base de Datos**: PostgreSQL 15
- **Servidor**: Gunicorn + Whitenoise
- **Autenticación**: JWT (Simple JWT)
- **Documentación API**: drf-spectacular (OpenAPI/Swagger)

### Infraestructura
- **Containerización**: Docker + Docker Compose
- **Compatible con**: AWS, Azure, Google Cloud, On-Premise

## Estructura del Proyecto

```
erp-cajas-carton/
├── backend/
│   ├── apps/
│   │   ├── core/           # Modelos base y utilidades
│   │   ├── productos/      # Gestión de productos y estructuras
│   │   ├── clientes/       # Gestión de clientes y proveedores
│   │   ├── inventario/     # Control de inventario con trazabilidad
│   │   └── produccion/     # Órdenes de trabajo y cálculos
│   ├── config/             # Configuración Django
│   └── manage.py
├── database/               # Scripts de inicialización DB
├── docker-compose.yml
├── Dockerfile
└── requirements.txt
```

## Instalación y Configuración

### Opción 1: Instalación con Docker (Recomendado)

#### Prerrequisitos
- Docker 20.10+
- Docker Compose 2.0+

#### Pasos

1. **Clonar el repositorio** (o descargar los archivos)

2. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

3. **Construir y levantar contenedores**
```bash
docker-compose up --build
```

4. **Crear superusuario**
```bash
docker-compose exec backend python manage.py createsuperuser
```

5. **Acceder a la aplicación**
- API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin/
- Documentación: http://localhost:8000/api/docs/

### Opción 2: Instalación Local

#### Prerrequisitos
- Python 3.11+
- PostgreSQL 15+
- pip y virtualenv

#### Pasos

1. **Crear y activar entorno virtual**
```bash
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
```

2. **Instalar dependencias**
```bash
pip install -r requirements.txt
```

3. **Configurar PostgreSQL**
```bash
# Crear base de datos
createdb erp_cajas
```

4. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con:
DB_HOST=localhost
DB_NAME=erp_cajas
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
```

5. **Ejecutar migraciones**
```bash
cd backend
python manage.py migrate
```

6. **Crear superusuario**
```bash
python manage.py createsuperuser
```

7. **Iniciar servidor de desarrollo**
```bash
python manage.py runserver
```

## Configuración para Diferentes Entornos

### Desarrollo Local
En `.env`:
```env
DEBUG=True
DB_HOST=localhost
```

### Docker Compose
En `.env`:
```env
DEBUG=True
DB_HOST=db
```

### AWS (RDS + EC2/ECS)
En `.env`:
```env
DEBUG=False
DB_HOST=tu-instancia.xxxxx.us-east-1.rds.amazonaws.com
DB_PORT=5432
ALLOWED_HOSTS=tu-dominio.com,api.tu-dominio.com
```

### Azure (PostgreSQL + App Service)
En `.env`:
```env
DEBUG=False
DB_HOST=tu-servidor.postgres.database.azure.com
DB_USER=tu-usuario@tu-servidor
ALLOWED_HOSTS=tu-app.azurewebsites.net
```

## API Endpoints

### Autenticación
- `POST /api/token/` - Obtener token JWT
- `POST /api/token/refresh/` - Refrescar token

### Productos
- `GET/POST /api/productos/materias-primas/` - Listar/crear materias primas
- `GET/POST /api/productos/estructuras/` - Listar/crear estructuras de cajas
- `GET /api/productos/estructuras/{id}/calcular_area/` - Calcular área de desarrollo
- `GET/POST /api/productos/herramientas/` - Listar/crear herramientas

### Clientes
- `GET/POST /api/clientes/clientes/` - Listar/crear clientes
- `GET/POST /api/clientes/proveedores/` - Listar/crear proveedores

### Inventario
- `GET/POST /api/inventario/stock/` - Listar/crear inventario
- `GET /api/inventario/stock/disponible/` - Ver solo inventario disponible
- `GET /api/inventario/stock/resumen_por_mp/` - Resumen agrupado por MP
- `GET /api/inventario/movimientos/` - Historial de movimientos

### Producción
- `GET/POST /api/produccion/ordenes/` - Listar/crear órdenes de trabajo
- `POST /api/produccion/ordenes/calcular/` - Calcular consumo sin crear orden
- `GET /api/produccion/ordenes/{id}/validar_inventario/` - Validar disponibilidad
- `POST /api/produccion/ordenes/{id}/iniciar/` - Iniciar producción
- `POST /api/produccion/ordenes/{id}/finalizar/` - Finalizar producción
- `POST /api/produccion/ordenes/{id}/registrar_consumo/` - Registrar consumo de MP

## Funcionalidades Clave

### Cálculo de Consumo de M²

La función `calcular_consumo_m2` calcula automáticamente:
- M² netos necesarios (sin merma)
- M² brutos (con factor de merma aplicado)
- Consumo de cada capa de cartón
- Conversión a kg para materiales con gramaje
- Costo estimado de materia prima

Ejemplo de uso:
```python
from apps.produccion.services import calcular_consumo_m2

resultado = calcular_consumo_m2(
    estructura_caja_id=1,
    cantidad_solicitada=1000,
    factor_merma_override=1.08  # 8% merma (opcional)
)

print(f"M² Brutos necesarios: {resultado['total_m2_bruto']}")
print(f"Costo estimado: ${resultado['monto_estimado_mp']}")
```

### Trazabilidad de Inventario (FIFO)

El sistema registra automáticamente:
- Lote/bobina de origen para cada consumo
- Movimientos de entrada y salida
- Relación con órdenes de trabajo
- Consumo FIFO (First In, First Out)

### Estructura de Capas

Define cajas con múltiples capas:
- Liner exterior (papel kraft, test, blanco)
- Onda/flauta (C, B, E)
- Liner interior
- Gramaje específico por capa

## Modelos de Datos Principales

### MateriaPrima
Papeles, ondas, adhesivos, tintas

### EstructuraCaja
Define tipo de caja, dimensiones y factor de merma

### CapaCarton
Composición de capas con gramajes específicos

### InventarioMP
Stock con trazabilidad por lote/bobina

### OrdenTrabajo
Gestión completa del ciclo de producción

## Comandos Útiles

### Desarrollo
```bash
# Ejecutar migraciones
python manage.py migrate

# Crear migraciones
python manage.py makemigrations

# Shell interactivo
python manage.py shell

# Crear datos de prueba
python manage.py loaddata initial_data.json
```

### Docker
```bash
# Ver logs
docker-compose logs -f backend

# Reiniciar servicios
docker-compose restart

# Ejecutar comandos en contenedor
docker-compose exec backend python manage.py shell

# Detener servicios
docker-compose down
```

### Producción
```bash
# Recolectar archivos estáticos
python manage.py collectstatic

# Iniciar con Gunicorn
gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 3
```

## Testing

```bash
# Ejecutar tests
pytest

# Con cobertura
pytest --cov=apps

# Tests específicos
pytest apps/produccion/tests/
```

## Contribución

Este es un proyecto base que puede ser extendido con:
- Módulo de facturación
- Módulo de CRM avanzado
- Reportes y analítica
- Gestión de calidad
- Integración con sistemas externos

## Licencia

[Especificar licencia]

## Soporte

Para preguntas o soporte técnico, contactar a [tu-email@dominio.com]

---

**Desarrollado como base arquitectónica para empresas de fabricación de cajas de cartón corrugado**
