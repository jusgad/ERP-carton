"""
Servicios de lógica de negocio para el módulo de producción
Contiene funciones críticas de cálculo de consumos
"""
from decimal import Decimal
from typing import Dict, Any
from apps.productos.models import EstructuraCaja, CapaCarton


def calcular_consumo_m2(
    estructura_caja_id: int,
    cantidad_solicitada: int,
    factor_merma_override: Decimal = None
) -> Dict[str, Any]:
    """
    Calcula el consumo de metros cuadrados de cartón y el costo estimado
    para una orden de producción.

    Parámetros:
    -----------
    estructura_caja_id : int
        ID de la estructura de caja a producir
    cantidad_solicitada : int
        Cantidad de cajas a producir
    factor_merma_override : Decimal, opcional
        Factor de merma personalizado. Si no se proporciona, usa el de la estructura

    Retorna:
    --------
    dict : Diccionario con los siguientes campos:
        - total_m2_neto: M² sin considerar merma
        - total_m2_bruto: M² con factor de merma aplicado
        - monto_estimado_mp: Costo total estimado de materia prima
        - detalle_capas: Lista con el detalle por cada capa
        - estructura_info: Información de la estructura

    Raises:
    -------
    ValueError: Si la estructura no existe o no tiene capas definidas
    """
    try:
        estructura = EstructuraCaja.objects.get(id=estructura_caja_id, activo=True)
    except EstructuraCaja.DoesNotExist:
        raise ValueError(f"No se encontró la estructura con ID {estructura_caja_id}")

    # Obtener capas de la estructura
    capas = CapaCarton.objects.filter(
        estructura_caja=estructura
    ).select_related('materia_prima').order_by('orden_capa')

    if not capas.exists():
        raise ValueError(f"La estructura {estructura.codigo_estructura} no tiene capas definidas")

    # Determinar factor de merma
    factor_merma = factor_merma_override if factor_merma_override else estructura.factor_merma

    # Calcular área de desarrollo de una caja en m²
    area_unitaria_m2 = estructura.calcular_area_desarrollo()

    # Cálculo de m² netos (sin merma)
    total_m2_neto = Decimal(str(area_unitaria_m2)) * cantidad_solicitada

    # Cálculo de m² brutos (con merma)
    total_m2_bruto = total_m2_neto * factor_merma

    # Calcular costos por capa
    detalle_capas = []
    costo_total_mp = Decimal('0.00')

    for capa in capas:
        # M² para esta capa
        m2_capa_neto = total_m2_neto
        m2_capa_bruto = total_m2_bruto

        # Calcular peso en kg (si aplica para papeles)
        peso_kg = None
        if capa.materia_prima.unidad_medida_compra == 'KG':
            # Convertir gramaje (g/m²) a kg
            # gramaje está en g/m², dividimos entre 1000 para convertir a kg/m²
            peso_por_m2 = capa.gramaje / 1000
            peso_kg = float(m2_capa_bruto) * float(peso_por_m2)

        # Calcular costo
        if capa.materia_prima.unidad_medida_compra == 'KG' and peso_kg:
            costo_capa = Decimal(str(peso_kg)) * capa.materia_prima.costo_unitario_base
            cantidad_consumida = Decimal(str(peso_kg))
            unidad = 'KG'
        elif capa.materia_prima.unidad_medida_compra == 'M2':
            costo_capa = m2_capa_bruto * capa.materia_prima.costo_unitario_base
            cantidad_consumida = m2_capa_bruto
            unidad = 'M2'
        else:
            # Para otros materiales (adhesivos, tintas)
            # Se puede implementar lógica específica
            costo_capa = Decimal('0.00')
            cantidad_consumida = Decimal('0.00')
            unidad = capa.materia_prima.unidad_medida_compra

        costo_total_mp += costo_capa

        detalle_capas.append({
            'orden_capa': capa.orden_capa,
            'tipo_capa': capa.get_tipo_capa_display(),
            'materia_prima': {
                'codigo': capa.materia_prima.codigo_mp,
                'nombre': capa.materia_prima.nombre_mp,
                'unidad': capa.materia_prima.unidad_medida_compra,
            },
            'gramaje': float(capa.gramaje),
            'm2_neto': float(m2_capa_neto),
            'm2_bruto': float(m2_capa_bruto),
            'cantidad_consumida': float(cantidad_consumida),
            'unidad_consumo': unidad,
            'costo_unitario': float(capa.materia_prima.costo_unitario_base),
            'costo_total': float(costo_capa),
        })

    # Resultado final
    resultado = {
        'total_m2_neto': float(total_m2_neto),
        'total_m2_bruto': float(total_m2_bruto),
        'factor_merma_aplicado': float(factor_merma),
        'monto_estimado_mp': float(costo_total_mp),
        'area_unitaria_m2': area_unitaria_m2,
        'cantidad_cajas': cantidad_solicitada,
        'estructura_info': {
            'codigo': estructura.codigo_estructura,
            'nombre': estructura.nombre_estructura,
            'tipo': estructura.get_tipo_caja_display(),
            'dimensiones': {
                'largo_mm': float(estructura.dimension_largo),
                'ancho_mm': float(estructura.dimension_ancho),
                'alto_mm': float(estructura.dimension_alto),
            }
        },
        'detalle_capas': detalle_capas,
    }

    return resultado


def validar_inventario_disponible(estructura_caja_id: int, cantidad_solicitada: int) -> Dict[str, Any]:
    """
    Valida si hay inventario suficiente para producir la cantidad solicitada

    Retorna:
    --------
    dict :
        - disponible: bool
        - faltantes: lista de materiales faltantes
        - detalle: detalle del consumo vs disponible
    """
    from apps.inventario.models import InventarioMP

    # Calcular consumos necesarios
    consumo = calcular_consumo_m2(estructura_caja_id, cantidad_solicitada)

    faltantes = []
    detalle_disponibilidad = []

    for capa_detalle in consumo['detalle_capas']:
        materia_prima_codigo = capa_detalle['materia_prima']['codigo']
        cantidad_requerida = Decimal(str(capa_detalle['cantidad_consumida']))

        # Buscar inventario disponible
        inventarios_disponibles = InventarioMP.objects.filter(
            materia_prima__codigo_mp=materia_prima_codigo,
            bloqueado=False,
            cantidad_actual__gt=0
        ).order_by('fecha_ingreso')  # FIFO

        cantidad_disponible = sum(inv.cantidad_actual for inv in inventarios_disponibles)

        estado = {
            'materia_prima': capa_detalle['materia_prima'],
            'cantidad_requerida': float(cantidad_requerida),
            'cantidad_disponible': float(cantidad_disponible),
            'suficiente': cantidad_disponible >= cantidad_requerida,
        }

        if not estado['suficiente']:
            faltantes.append({
                'materia_prima': materia_prima_codigo,
                'nombre': capa_detalle['materia_prima']['nombre'],
                'faltante': float(cantidad_requerida - cantidad_disponible),
                'unidad': capa_detalle['unidad_consumo'],
            })

        detalle_disponibilidad.append(estado)

    return {
        'disponible': len(faltantes) == 0,
        'faltantes': faltantes,
        'detalle': detalle_disponibilidad,
    }


def registrar_consumo_produccion(orden_trabajo_id: int, usuario: str) -> Dict[str, Any]:
    """
    Registra el consumo de materias primas de una orden de trabajo
    y actualiza el inventario usando trazabilidad FIFO

    Parámetros:
    -----------
    orden_trabajo_id : int
        ID de la orden de trabajo
    usuario : str
        Usuario responsable del movimiento

    Retorna:
    --------
    dict : Resumen de los movimientos realizados
    """
    from apps.produccion.models import OrdenTrabajo
    from apps.inventario.models import InventarioMP, MovimientoInventario
    from django.db import transaction

    try:
        orden = OrdenTrabajo.objects.get(id=orden_trabajo_id)
    except OrdenTrabajo.DoesNotExist:
        raise ValueError(f"No se encontró la orden de trabajo con ID {orden_trabajo_id}")

    # Calcular consumos
    consumo = calcular_consumo_m2(orden.estructura_caja_id, orden.cantidad_solicitada)

    movimientos_realizados = []

    with transaction.atomic():
        for capa_detalle in consumo['detalle_capas']:
            materia_prima_codigo = capa_detalle['materia_prima']['codigo']
            cantidad_a_consumir = Decimal(str(capa_detalle['cantidad_consumida']))

            # Obtener inventarios disponibles (FIFO)
            inventarios = InventarioMP.objects.filter(
                materia_prima__codigo_mp=materia_prima_codigo,
                bloqueado=False,
                cantidad_actual__gt=0
            ).order_by('fecha_ingreso').select_for_update()

            cantidad_restante = cantidad_a_consumir

            for inventario in inventarios:
                if cantidad_restante <= 0:
                    break

                # Determinar cuánto consumir de este lote
                cantidad_de_este_lote = min(inventario.cantidad_actual, cantidad_restante)

                # Registrar movimiento
                movimiento = MovimientoInventario.objects.create(
                    inventario_mp=inventario,
                    tipo_movimiento='SALIDA',
                    cantidad=cantidad_de_este_lote,
                    orden_trabajo=orden,
                    referencia=orden.numero_orden,
                    usuario_responsable=usuario,
                    observaciones=f'Consumo para OT {orden.numero_orden}'
                )

                # Actualizar inventario
                inventario.consumir_inventario(cantidad_de_este_lote)

                movimientos_realizados.append({
                    'lote': inventario.lote_bobina,
                    'materia_prima': materia_prima_codigo,
                    'cantidad': float(cantidad_de_este_lote),
                    'movimiento_id': movimiento.id,
                })

                cantidad_restante -= cantidad_de_este_lote

            if cantidad_restante > 0:
                raise ValueError(
                    f"Inventario insuficiente para {materia_prima_codigo}. "
                    f"Faltante: {cantidad_restante}"
                )

    return {
        'orden_trabajo': orden.numero_orden,
        'movimientos': movimientos_realizados,
        'total_movimientos': len(movimientos_realizados),
    }
