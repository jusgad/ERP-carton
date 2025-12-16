"""
Views para el módulo de Inventario
"""
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum
from .models import InventarioMP, MovimientoInventario
from .serializers import (
    InventarioMPSerializer,
    InventarioMPListSerializer,
    MovimientoInventarioSerializer
)


class InventarioMPViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Inventario de Materias Primas
    """
    queryset = InventarioMP.objects.all().select_related('materia_prima', 'proveedor')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['materia_prima', 'proveedor', 'bloqueado']
    search_fields = ['lote_bobina', 'materia_prima__codigo_mp', 'materia_prima__nombre_mp']
    ordering_fields = ['fecha_ingreso', 'cantidad_actual']
    ordering = ['-fecha_ingreso']

    def get_serializer_class(self):
        if self.action == 'list':
            return InventarioMPListSerializer
        return InventarioMPSerializer

    @action(detail=False, methods=['get'])
    def disponible(self, request):
        """
        Lista solo inventario disponible (no bloqueado y con stock)
        """
        inventarios = self.queryset.filter(bloqueado=False, cantidad_actual__gt=0)
        serializer = self.get_serializer(inventarios, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def resumen_por_mp(self, request):
        """
        Resumen de inventario agrupado por materia prima
        """
        resumen = self.queryset.values(
            'materia_prima__codigo_mp',
            'materia_prima__nombre_mp',
            'unidad_inventario'
        ).annotate(
            total_disponible=Sum('cantidad_actual')
        ).order_by('materia_prima__codigo_mp')

        return Response(resumen)

    @action(detail=True, methods=['post'])
    def bloquear(self, request, pk=None):
        """
        Bloquea un lote de inventario
        """
        inventario = self.get_object()
        motivo = request.data.get('motivo', 'Sin motivo especificado')

        inventario.bloqueado = True
        inventario.motivo_bloqueo = motivo
        inventario.save()

        return Response({
            'message': 'Inventario bloqueado correctamente',
            'lote': inventario.lote_bobina
        })

    @action(detail=True, methods=['post'])
    def desbloquear(self, request, pk=None):
        """
        Desbloquea un lote de inventario
        """
        inventario = self.get_object()

        inventario.bloqueado = False
        inventario.motivo_bloqueo = ''
        inventario.save()

        return Response({
            'message': 'Inventario desbloqueado correctamente',
            'lote': inventario.lote_bobina
        })


class MovimientoInventarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para consulta de Movimientos de Inventario
    """
    queryset = MovimientoInventario.objects.all().select_related(
        'inventario_mp__materia_prima',
        'orden_trabajo'
    )
    serializer_class = MovimientoInventarioSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['tipo_movimiento', 'inventario_mp', 'orden_trabajo']
    ordering = ['-fecha_movimiento']
    http_method_names = ['get', 'post', 'head', 'options']  # Solo lectura y creación

    @action(detail=False, methods=['get'])
    def por_lote(self, request):
        """
        Historial de movimientos de un lote específico
        """
        lote = request.query_params.get('lote')
        if not lote:
            return Response({'error': 'Parámetro "lote" requerido'}, status=400)

        movimientos = self.queryset.filter(inventario_mp__lote_bobina=lote)
        serializer = self.get_serializer(movimientos, many=True)
        return Response(serializer.data)
