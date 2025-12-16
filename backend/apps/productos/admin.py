"""
Configuración del Admin para Productos
"""
from django.contrib import admin
from .models import MateriaPrima, EstructuraCaja, CapaCarton, Herramienta


@admin.register(MateriaPrima)
class MateriaPrimaAdmin(admin.ModelAdmin):
    list_display = ['codigo_mp', 'nombre_mp', 'tipo_material', 'costo_unitario_base', 'activo']
    list_filter = ['tipo_material', 'activo', 'unidad_medida_compra']
    search_fields = ['codigo_mp', 'nombre_mp']
    ordering = ['codigo_mp']


class CapaCartonInline(admin.TabularInline):
    model = CapaCarton
    extra = 1
    ordering = ['orden_capa']


@admin.register(EstructuraCaja)
class EstructuraCajaAdmin(admin.ModelAdmin):
    list_display = ['codigo_estructura', 'nombre_estructura', 'tipo_caja', 'dimension_largo', 'dimension_ancho', 'dimension_alto', 'activo']
    list_filter = ['tipo_caja', 'activo']
    search_fields = ['codigo_estructura', 'nombre_estructura']
    ordering = ['codigo_estructura']
    inlines = [CapaCartonInline]


@admin.register(Herramienta)
class HerramientaAdmin(admin.ModelAdmin):
    list_display = ['codigo_interno', 'tipo', 'estado', 'ubicacion_almacen', 'activo']
    list_filter = ['tipo', 'estado', 'activo']
    search_fields = ['codigo_interno', 'descripcion']
    ordering = ['codigo_interno']
