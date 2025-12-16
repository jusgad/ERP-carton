"""
Configuración del Admin para Producción
"""
from django.contrib import admin
from .models import OrdenTrabajo


@admin.register(OrdenTrabajo)
class OrdenTrabajoAdmin(admin.ModelAdmin):
    list_display = ['numero_orden', 'cliente', 'estructura_caja', 'cantidad_solicitada', 'cantidad_producida', 'estado_orden', 'prioridad', 'fecha_entrega_estimada']
    list_filter = ['estado_orden', 'prioridad', 'fecha_creacion', 'fecha_entrega_estimada']
    search_fields = ['numero_orden', 'cliente__nombre', 'estructura_caja__codigo_estructura']
    ordering = ['-fecha_creacion', '-prioridad']
    readonly_fields = ['numero_orden', 'fecha_creacion', 'm2_neto_calculado', 'm2_bruto_calculado', 'costo_mp_estimado', 'created_at', 'updated_at']

    fieldsets = (
        ('Información General', {
            'fields': ('numero_orden', 'cliente', 'estado_orden', 'prioridad')
        }),
        ('Producción', {
            'fields': ('estructura_caja', 'herramienta', 'cantidad_solicitada', 'cantidad_producida')
        }),
        ('Fechas', {
            'fields': ('fecha_creacion', 'fecha_entrega_estimada', 'fecha_inicio_produccion', 'fecha_finalizacion')
        }),
        ('Cálculos', {
            'fields': ('m2_neto_calculado', 'm2_bruto_calculado', 'costo_mp_estimado'),
            'classes': ('collapse',)
        }),
        ('Detalles Adicionales', {
            'fields': ('especificaciones', 'notas_produccion'),
            'classes': ('collapse',)
        }),
    )
