"""
Configuración del Admin para Clientes
"""
from django.contrib import admin
from .models import Cliente, Proveedor


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ['codigo_cliente', 'nombre', 'contacto', 'telefono', 'activo']
    list_filter = ['activo']
    search_fields = ['codigo_cliente', 'nombre', 'rfc']
    ordering = ['nombre']


@admin.register(Proveedor)
class ProveedorAdmin(admin.ModelAdmin):
    list_display = ['codigo_proveedor', 'nombre', 'tipo_suministro', 'telefono', 'activo']
    list_filter = ['activo', 'tipo_suministro']
    search_fields = ['codigo_proveedor', 'nombre', 'rfc']
    ordering = ['nombre']
