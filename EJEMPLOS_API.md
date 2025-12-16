# Ejemplos de Uso de la API - ERP Cajas de Cartón

Esta guía proporciona ejemplos prácticos de cómo usar la API del ERP.

## Autenticación

### 1. Obtener Token JWT

```bash
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "tu_password"
  }'
```

**Respuesta:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### 2. Usar Token en Peticiones

```bash
export TOKEN="eyJ0eXAiOiJKV1QiLCJhbGc..."

curl -X GET http://localhost:8000/api/productos/materias-primas/ \
  -H "Authorization: Bearer $TOKEN"
```

## Módulo de Productos

### Crear Materia Prima

```bash
curl -X POST http://localhost:8000/api/productos/materias-primas/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "codigo_mp": "MP-005",
    "nombre_mp": "Papel Blanco 150g",
    "tipo_material": "PAPEL_BLANCO",
    "unidad_medida_compra": "KG",
    "costo_unitario_base": "32.50",
    "descripcion": "Papel blanco importado"
  }'
```

### Crear Estructura de Caja

```bash
curl -X POST http://localhost:8000/api/productos/estructuras/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "codigo_estructura": "EST-002",
    "nombre_estructura": "Caja Troquelada 50x40x30cm",
    "tipo_caja": "TROQUELADA",
    "dimension_largo": "500.00",
    "dimension_ancho": "400.00",
    "dimension_alto": "300.00",
    "factor_merma": "1.08"
  }'
```

### Agregar Capa a Estructura

```bash
curl -X POST http://localhost:8000/api/productos/capas/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "estructura_caja": 1,
    "materia_prima": 1,
    "orden_capa": 1,
    "tipo_capa": "LINER_EXT",
    "gramaje": "200.00"
  }'
```

### Calcular Área de Desarrollo

```bash
curl -X GET http://localhost:8000/api/productos/estructuras/1/calcular_area/ \
  -H "Authorization: Bearer $TOKEN"
```

**Respuesta:**
```json
{
  "estructura_id": 1,
  "codigo": "EST-001",
  "area_desarrollo_m2": 0.455
}
```

## Módulo de Inventario

### Registrar Entrada de Inventario

```bash
curl -X POST http://localhost:8000/api/inventario/stock/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "materia_prima": 1,
    "proveedor": 1,
    "lote_bobina": "BOB-2024-004",
    "cantidad_inicial": "2500.000",
    "cantidad_actual": "2500.000",
    "unidad_inventario": "KG",
    "ancho_bobina_mm": "1600.00",
    "peso_gramaje": "200.00",
    "fecha_ingreso": "2024-01-15",
    "ubicacion_almacen": "Bodega B - Rack 1",
    "costo_unitario_compra": "28.50"
  }'
```

### Consultar Inventario Disponible

```bash
curl -X GET http://localhost:8000/api/inventario/stock/disponible/ \
  -H "Authorization: Bearer $TOKEN"
```

### Resumen por Materia Prima

```bash
curl -X GET http://localhost:8000/api/inventario/stock/resumen_por_mp/ \
  -H "Authorization: Bearer $TOKEN"
```

**Respuesta:**
```json
[
  {
    "materia_prima__codigo_mp": "MP-001",
    "materia_prima__nombre_mp": "Papel Kraft 200g",
    "unidad_inventario": "KG",
    "total_disponible": 7500.0
  },
  {
    "materia_prima__codigo_mp": "MP-002",
    "materia_prima__nombre_mp": "Papel Test 125g",
    "unidad_inventario": "KG",
    "total_disponible": 3000.0
  }
]
```

### Bloquear Inventario

```bash
curl -X POST http://localhost:8000/api/inventario/stock/1/bloquear/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "motivo": "Calidad - Gramaje fuera de especificación"
  }'
```

### Consultar Movimientos por Lote

```bash
curl -X GET "http://localhost:8000/api/inventario/movimientos/por_lote/?lote=BOB-2024-001" \
  -H "Authorization: Bearer $TOKEN"
```

## Módulo de Producción

### Crear Orden de Trabajo

```bash
curl -X POST http://localhost:8000/api/produccion/ordenes/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cliente": 1,
    "estructura_caja": 1,
    "herramienta": 1,
    "cantidad_solicitada": 3000,
    "fecha_entrega_estimada": "2024-02-15",
    "prioridad": "ALTA",
    "especificaciones": "Impresión a 2 colores"
  }'
```

**Respuesta:**
```json
{
  "id": 2,
  "numero_orden": "OT-202401-0002",
  "cliente": 1,
  "estructura_caja": 1,
  "cantidad_solicitada": 3000,
  "m2_neto_calculado": "1365.0000",
  "m2_bruto_calculado": "1433.2500",
  "costo_mp_estimado": "27845.63",
  "estado_orden": "COTIZACION",
  "prioridad": "ALTA"
}
```

### Calcular Consumo sin Crear Orden

```bash
curl -X POST http://localhost:8000/api/produccion/ordenes/calcular/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "estructura_caja_id": 1,
    "cantidad_solicitada": 1000,
    "factor_merma_override": "1.08"
  }'
```

**Respuesta:**
```json
{
  "total_m2_neto": 455.0,
  "total_m2_bruto": 491.4,
  "factor_merma_aplicado": 1.08,
  "monto_estimado_mp": 9532.85,
  "area_unitaria_m2": 0.455,
  "cantidad_cajas": 1000,
  "estructura_info": {
    "codigo": "EST-001",
    "nombre": "Caja Americana 40x30x25cm",
    "tipo": "Caja Americana (Regular Slotted Container)",
    "dimensiones": {
      "largo_mm": 400.0,
      "ancho_mm": 300.0,
      "alto_mm": 250.0
    }
  },
  "detalle_capas": [
    {
      "orden_capa": 1,
      "tipo_capa": "Liner Exterior",
      "materia_prima": {
        "codigo": "MP-001",
        "nombre": "Papel Kraft 200g",
        "unidad": "KG"
      },
      "gramaje": 200.0,
      "m2_neto": 455.0,
      "m2_bruto": 491.4,
      "cantidad_consumida": 98.28,
      "unidad_consumo": "KG",
      "costo_unitario": 28.5,
      "costo_total": 2800.98
    }
  ]
}
```

### Validar Inventario Disponible

```bash
curl -X GET http://localhost:8000/api/produccion/ordenes/1/validar_inventario/ \
  -H "Authorization: Bearer $TOKEN"
```

**Respuesta:**
```json
{
  "disponible": true,
  "faltantes": [],
  "detalle": [
    {
      "materia_prima": {
        "codigo": "MP-001",
        "nombre": "Papel Kraft 200g",
        "unidad": "KG"
      },
      "cantidad_requerida": 98.28,
      "cantidad_disponible": 5000.0,
      "suficiente": true
    }
  ]
}
```

### Iniciar Producción

```bash
curl -X POST http://localhost:8000/api/produccion/ordenes/1/iniciar/ \
  -H "Authorization: Bearer $TOKEN"
```

### Registrar Consumo de Materias Primas

```bash
curl -X POST http://localhost:8000/api/produccion/ordenes/1/registrar_consumo/ \
  -H "Authorization: Bearer $TOKEN"
```

**Respuesta:**
```json
{
  "orden_trabajo": "OT-202401-0001",
  "movimientos": [
    {
      "lote": "BOB-2024-001",
      "materia_prima": "MP-001",
      "cantidad": 98.28,
      "movimiento_id": 1
    },
    {
      "lote": "BOB-2024-003",
      "materia_prima": "MP-003",
      "cantidad": 61.43,
      "movimiento_id": 2
    }
  ],
  "total_movimientos": 3
}
```

### Finalizar Orden

```bash
curl -X POST http://localhost:8000/api/produccion/ordenes/1/finalizar/ \
  -H "Authorization: Bearer $TOKEN"
```

## Filtrado y Búsqueda

### Filtrar Órdenes por Estado

```bash
curl -X GET "http://localhost:8000/api/produccion/ordenes/?estado_orden=EN_PROCESO" \
  -H "Authorization: Bearer $TOKEN"
```

### Buscar Cliente

```bash
curl -X GET "http://localhost:8000/api/clientes/clientes/?search=Distribuidora" \
  -H "Authorization: Bearer $TOKEN"
```

### Filtrar Inventario por Materia Prima

```bash
curl -X GET "http://localhost:8000/api/inventario/stock/?materia_prima=1" \
  -H "Authorization: Bearer $TOKEN"
```

### Ordenar Resultados

```bash
curl -X GET "http://localhost:8000/api/produccion/ordenes/?ordering=-prioridad,fecha_entrega_estimada" \
  -H "Authorization: Bearer $TOKEN"
```

## Paginación

```bash
curl -X GET "http://localhost:8000/api/inventario/movimientos/?page=2&page_size=20" \
  -H "Authorization: Bearer $TOKEN"
```

## Documentación Interactiva

Accede a la documentación Swagger en:
```
http://localhost:8000/api/docs/
```

O descarga el esquema OpenAPI:
```
http://localhost:8000/api/schema/
```

## Flujo Completo de Producción

### 1. Crear Estructura de Caja con Capas
### 2. Registrar Inventario de Materias Primas
### 3. Crear Orden de Trabajo (se calculan consumos automáticamente)
### 4. Validar que hay inventario disponible
### 5. Iniciar producción
### 6. Registrar consumo de materias primas (actualiza inventario)
### 7. Finalizar orden

## Códigos de Estado HTTP

- `200 OK` - Petición exitosa
- `201 Created` - Recurso creado exitosamente
- `400 Bad Request` - Datos inválidos
- `401 Unauthorized` - Token inválido o ausente
- `404 Not Found` - Recurso no encontrado
- `500 Internal Server Error` - Error del servidor

## Manejo de Errores

```json
{
  "error": "Inventario insuficiente para MP-001. Faltante: 150.5 KG"
}
```

```json
{
  "codigo_mp": ["Este campo es obligatorio."],
  "costo_unitario_base": ["Asegúrate de que este valor sea mayor o igual a 0."]
}
```
