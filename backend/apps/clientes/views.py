"""
Views para el módulo de Clientes
"""
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Cliente, Proveedor
from .serializers import ClienteSerializer, ProveedorSerializer


class ClienteViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Clientes
    """
    queryset = Cliente.objects.filter(activo=True)
    serializer_class = ClienteSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['codigo_cliente', 'nombre', 'rfc', 'contacto']
    ordering_fields = ['nombre', 'codigo_cliente']
    ordering = ['nombre']


class ProveedorViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Proveedores
    """
    queryset = Proveedor.objects.filter(activo=True)
    serializer_class = ProveedorSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tipo_suministro']
    search_fields = ['codigo_proveedor', 'nombre', 'rfc']
    ordering_fields = ['nombre', 'codigo_proveedor']
    ordering = ['nombre']
