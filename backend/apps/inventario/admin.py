"""
Configuración del Admin para Inventario
"""
from django.contrib import admin
from .models import InventarioMP, MovimientoInventario


@admin.register(InventarioMP)
class InventarioMPAdmin(admin.ModelAdmin):
    list_display = ['materia_prima', 'lote_bobina', 'cantidad_actual', 'unidad_inventario', 'proveedor', 'bloqueado', 'fecha_ingreso']
    list_filter = ['bloqueado', 'materia_prima__tipo_material', 'fecha_ingreso']
    search_fields = ['lote_bobina', 'materia_prima__codigo_mp', 'materia_prima__nombre_mp']
    ordering = ['-fecha_ingreso']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(MovimientoInventario)
class MovimientoInventarioAdmin(admin.ModelAdmin):
    list_display = ['inventario_mp', 'tipo_movimiento', 'cantidad', 'fecha_movimiento', 'orden_trabajo', 'usuario_responsable']
    list_filter = ['tipo_movimiento', 'fecha_movimiento']
    search_fields = ['inventario_mp__lote_bobina', 'referencia', 'orden_trabajo__numero_orden']
    ordering = ['-fecha_movimiento']
    readonly_fields = ['fecha_movimiento', 'created_at', 'updated_at']
