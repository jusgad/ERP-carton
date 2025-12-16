"""
Views para el módulo de Productos
"""
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import MateriaPrima, EstructuraCaja, CapaCarton, Herramienta
from .serializers import (
    MateriaPrimaSerializer,
    EstructuraCajaSerializer,
    EstructuraCajaListSerializer,
    CapaCartonSerializer,
    HerramientaSerializer
)


class MateriaPrimaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Materias Primas
    """
    queryset = MateriaPrima.objects.filter(activo=True)
    serializer_class = MateriaPrimaSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tipo_material', 'unidad_medida_compra']
    search_fields = ['codigo_mp', 'nombre_mp', 'descripcion']
    ordering_fields = ['codigo_mp', 'nombre_mp', 'costo_unitario_base']
    ordering = ['codigo_mp']


class EstructuraCajaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Estructuras de Cajas
    """
    queryset = EstructuraCaja.objects.filter(activo=True).prefetch_related('capas__materia_prima')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tipo_caja']
    search_fields = ['codigo_estructura', 'nombre_estructura']
    ordering_fields = ['codigo_estructura', 'nombre_estructura']
    ordering = ['codigo_estructura']

    def get_serializer_class(self):
        if self.action == 'list':
            return EstructuraCajaListSerializer
        return EstructuraCajaSerializer

    @action(detail=True, methods=['get'])
    def calcular_area(self, request, pk=None):
        """
        Endpoint para calcular el área de desarrollo de una estructura
        """
        estructura = self.get_object()
        area = estructura.calcular_area_desarrollo()
        return Response({
            'estructura_id': estructura.id,
            'codigo': estructura.codigo_estructura,
            'area_desarrollo_m2': area
        })


class CapaCartonViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Capas de Cartón
    """
    queryset = CapaCarton.objects.all().select_related('estructura_caja', 'materia_prima')
    serializer_class = CapaCartonSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['estructura_caja', 'tipo_capa']
    ordering = ['estructura_caja', 'orden_capa']


class HerramientaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Herramientas
    """
    queryset = Herramienta.objects.filter(activo=True)
    serializer_class = HerramientaSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tipo', 'estado']
    search_fields = ['codigo_interno', 'descripcion']
    ordering_fields = ['codigo_interno', 'tipo', 'estado']
    ordering = ['codigo_interno']

    @action(detail=False, methods=['get'])
    def disponibles(self, request):
        """
        Lista solo herramientas disponibles
        """
        herramientas = self.queryset.filter(estado='DISPONIBLE')
        serializer = self.get_serializer(herramientas, many=True)
        return Response(serializer.data)
