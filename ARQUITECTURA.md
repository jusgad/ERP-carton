# Arquitectura del Sistema ERP - Cajas de Cartón

## Visión General

El sistema está diseñado con una arquitectura de microservicios desacoplada, utilizando API RESTful como capa de comunicación. Esta arquitectura permite escalabilidad horizontal, mantenibilidad y portabilidad entre diferentes plataformas de deployment (local, AWS, Azure, GCP).

## Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                     CAPA DE PRESENTACIÓN                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Web App    │  │  Mobile App  │  │  Desktop App │      │
│  │  (React/Vue) │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS/REST
┌────────────────────────────┴────────────────────────────────┐
│                      API GATEWAY / NGINX                     │
│                    (Load Balancer / SSL)                     │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────┐
│                  CAPA DE APLICACIÓN (Backend)                │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            Django REST Framework (Python)               │ │
│  │                                                          │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │ │
│  │  │Productos │  │Clientes  │  │Inventario│            │ │
│  │  │Module    │  │Module    │  │Module    │            │ │
│  │  └──────────┘  └──────────┘  └──────────┘            │ │
│  │                                                          │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │ │
│  │  │Producción│  │Auth/JWT  │  │Core Utils│            │ │
│  │  │Module    │  │Module    │  │Module    │            │ │
│  │  └──────────┘  └──────────┘  └──────────┘            │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────────────┬────────────────────────────────┘
                             │ ORM (Django)
┌────────────────────────────┴────────────────────────────────┐
│                    CAPA DE PERSISTENCIA                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              PostgreSQL Database                        │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │ │
│  │  │Productos │  │Clientes  │  │Inventario│            │ │
│  │  │Tables    │  │Tables    │  │Tables    │            │ │
│  │  └──────────┘  └──────────┘  └──────────┘            │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Arquitectura de Módulos

### 1. Módulo Core
- **Responsabilidad**: Modelos base, utilidades compartidas, permisos
- **Componentes**:
  - TimeStampedModel (auditoría)
  - SoftDeleteModel (eliminación lógica)
  - Utilidades comunes

### 2. Módulo de Productos
- **Responsabilidad**: Gestión de catálogo de productos y estructuras
- **Entidades principales**:
  - MateriaPrima
  - EstructuraCaja
  - CapaCarton
  - Herramienta
- **Lógica de negocio**:
  - Cálculo de área de desarrollo
  - Validación de estructuras

### 3. Módulo de Inventario
- **Responsabilidad**: Control de stock con trazabilidad
- **Entidades principales**:
  - InventarioMP
  - MovimientoInventario
- **Lógica de negocio**:
  - Trazabilidad FIFO por lote
  - Bloqueo de inventario
  - Resúmenes de disponibilidad

### 4. Módulo de Producción
- **Responsabilidad**: Gestión del ciclo de producción
- **Entidades principales**:
  - OrdenTrabajo
- **Lógica crítica de negocio** (services.py):
  - `calcular_consumo_m2()` - Cálculo de consumos
  - `validar_inventario_disponible()` - Validación de stock
  - `registrar_consumo_produccion()` - Registro transaccional

### 5. Módulo de Clientes
- **Responsabilidad**: Gestión de clientes y proveedores
- **Entidades principales**:
  - Cliente
  - Proveedor

## Patrones de Diseño Implementados

### 1. Repository Pattern (Django ORM)
Los modelos actúan como repositorios, encapsulando la lógica de acceso a datos.

### 2. Service Layer
La lógica de negocio compleja se centraliza en módulos `services.py`:
- Separación de concerns
- Reutilización de lógica
- Testabilidad mejorada

### 3. Soft Delete Pattern
Eliminación lógica mediante flag `activo`, preservando integridad histórica.

### 4. API RESTful con ViewSets
ViewSets de DRF proporcionan CRUD completo con endpoints estándar.

### 5. Serializer Pattern
Transformación de datos entre representaciones internas y API.

## Capa de Seguridad

### Autenticación
- **JWT (JSON Web Tokens)** vía `djangorestframework-simplejwt`
- Access token: 8 horas
- Refresh token: 7 días con rotación

### Autorización
- Basada en permisos de Django
- Extensible a nivel de objeto (object-level permissions)

### CORS
- Configuración flexible para múltiples orígenes
- Controlado vía variable de entorno

## Escalabilidad

### Horizontal Scaling
El diseño stateless permite escalar horizontalmente:
```
                    ┌──────────────┐
                    │ Load Balancer│
                    └──────┬───────┘
            ┌──────────────┼──────────────┐
            │              │              │
     ┌──────▼─────┐ ┌─────▼──────┐ ┌────▼───────┐
     │ Backend 1  │ │ Backend 2  │ │ Backend N  │
     └──────┬─────┘ └─────┬──────┘ └────┬───────┘
            └──────────────┼──────────────┘
                    ┌──────▼───────┐
                    │  PostgreSQL  │
                    │   (Primary)  │
                    └──────────────┘
```

### Vertical Scaling
- Incrementar recursos de containers
- Optimización de consultas con índices
- Uso de `select_related` y `prefetch_related`

### Database Scaling
- Réplicas de lectura para consultas
- Particionamiento por fecha (MovimientoInventario)
- Índices estratégicos en campos de búsqueda frecuente

## Portabilidad Multi-Nube

### Variables de Entorno Centralizadas
Toda la configuración crítica se gestiona vía `.env`:
- Credenciales de base de datos
- Configuración de storage
- Claves de APIs externas

### Opciones de Deployment

#### 1. Local / On-Premise
```bash
DB_HOST=localhost
# o IP interna del servidor
```

#### 2. AWS
```yaml
- RDS para PostgreSQL
- EC2 / ECS / Fargate para backend
- S3 para archivos estáticos/media
- CloudFront para CDN
- ALB para load balancing

Variables:
DB_HOST=rds-instance.xxxxx.us-east-1.rds.amazonaws.com
AWS_STORAGE_BUCKET_NAME=erp-cajas-media
```

#### 3. Azure
```yaml
- Azure Database for PostgreSQL
- App Service / Container Instances
- Blob Storage para media
- CDN para estáticos
- Application Gateway

Variables:
DB_HOST=servidor.postgres.database.azure.com
DB_USER=usuario@servidor
AZURE_ACCOUNT_NAME=erpcajasstorage
```

#### 4. Google Cloud
```yaml
- Cloud SQL (PostgreSQL)
- Cloud Run / GKE
- Cloud Storage para media
- Cloud CDN

Variables:
DB_HOST=/cloudsql/proyecto:region:instancia
GCP_STORAGE_BUCKET=erp-cajas-bucket
```

## Estrategia de Cache

### Niveles de Cache (Futuro)

1. **Application Level**: Redis para:
   - Sesiones de usuario
   - Resultados de cálculos pesados
   - Catálogos estáticos

2. **Database Level**:
   - Query caching en PostgreSQL
   - Materialized views para reportes

3. **API Level**:
   - ETags para validación de cache
   - Cache-Control headers

## Monitoreo y Observabilidad

### Logging
- Logs estructurados en formato JSON
- Niveles: DEBUG, INFO, WARNING, ERROR, CRITICAL
- Rotación de logs automática

### Métricas (Recomendadas)
- **Aplicación**: Prometheus + Grafana
- **Base de datos**: pg_stat_statements
- **Infraestructura**: CloudWatch / Azure Monitor / Stackdriver

### Trazabilidad de Transacciones
- UUID para request tracking
- Log de auditoría en MovimientoInventario
- Registro de usuario responsable

## Backup y Disaster Recovery

### Estrategia de Backup
1. **Base de datos**:
   - Backup diario automático
   - Retention: 30 días
   - Punto de recuperación (RPO): 24 horas

2. **Archivos media**:
   - Sincronización a storage redundante
   - Versionado habilitado

### Plan de Recuperación
- RTO (Recovery Time Objective): 4 horas
- RPO (Recovery Point Objective): 24 horas
- Procedimientos documentados

## Consideraciones de Rendimiento

### Optimizaciones Implementadas

1. **ORM Optimization**:
   - `select_related()` para ForeignKeys
   - `prefetch_related()` para relaciones inversas
   - Índices en campos frecuentemente filtrados

2. **API Response**:
   - Paginación por defecto (50 items)
   - Serializers simplificados para listas
   - Compresión gzip habilitada

3. **Database**:
   - Índices compuestos en unique_together
   - Índices en campos de fecha
   - Connection pooling

### Puntos de Optimización Futura

1. Implementar cache de Redis
2. Async tasks con Celery para:
   - Generación de reportes
   - Cálculos masivos
   - Notificaciones por email
3. Compresión de respuestas JSON
4. CDN para assets estáticos

## Testing Strategy

### Niveles de Testing

1. **Unit Tests**: Modelos y funciones de services
2. **Integration Tests**: APIs endpoints
3. **End-to-End Tests**: Flujos completos de negocio

### Cobertura Objetivo
- Servicios críticos: 90%+
- Modelos: 80%+
- Views: 70%+

## CI/CD Pipeline

### Flujo Recomendado

```
┌──────────────┐
│  Git Push    │
└──────┬───────┘
       │
┌──────▼────────────────────┐
│  1. Run Tests             │
│  2. Linting (flake8)      │
│  3. Security Scan         │
└──────┬────────────────────┘
       │ ✓ Pass
┌──────▼────────────────────┐
│  Build Docker Image       │
│  Push to Registry         │
└──────┬────────────────────┘
       │
┌──────▼────────────────────┐
│  Deploy to Staging        │
│  Run Integration Tests    │
└──────┬────────────────────┘
       │ Manual Approval
┌──────▼────────────────────┐
│  Deploy to Production     │
│  Blue-Green / Canary      │
└───────────────────────────┘
```

## Seguridad Adicional

### Buenas Prácticas Implementadas

1. **SQL Injection**: Protegido por Django ORM
2. **XSS**: Escape automático en templates
3. **CSRF**: Tokens CSRF en formularios
4. **Secretos**: No hardcodeados, vía environment
5. **HTTPS Only**: Forzado en producción
6. **Security Headers**:
   - X-Content-Type-Options
   - X-Frame-Options
   - Strict-Transport-Security

### Auditoría
- Timestamps en todos los modelos
- Registro de usuario en movimientos críticos
- Logs de acceso a API

## Documentación de API

### OpenAPI/Swagger
- Generación automática con drf-spectacular
- Disponible en `/api/docs/`
- Schema descargable en `/api/schema/`

### Versionado de API
- Preparado para versionado en URLs
- Ejemplo futuro: `/api/v2/productos/`

## Conclusión

Esta arquitectura proporciona:
- **Flexibilidad**: Fácil extensión con nuevos módulos
- **Portabilidad**: Deploy en cualquier infraestructura
- **Escalabilidad**: Horizontal y vertical
- **Mantenibilidad**: Código organizado y documentado
- **Seguridad**: Múltiples capas de protección
