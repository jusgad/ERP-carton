"""
Views para el módulo de Producción
"""
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import OrdenTrabajo
from .serializers import (
    OrdenTrabajoSerializer,
    OrdenTrabajoListSerializer,
    CalculoConsumoSerializer
)
from .services import (
    calcular_consumo_m2,
    validar_inventario_disponible,
    registrar_consumo_produccion
)


class OrdenTrabajoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de Órdenes de Trabajo
    """
    queryset = OrdenTrabajo.objects.all().select_related(
        'cliente', 'estructura_caja', 'herramienta'
    )
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['estado_orden', 'prioridad', 'cliente']
    search_fields = ['numero_orden', 'cliente__nombre']
    ordering_fields = ['fecha_creacion', 'fecha_entrega_estimada', 'prioridad']
    ordering = ['-fecha_creacion']

    def get_serializer_class(self):
        if self.action == 'list':
            return OrdenTrabajoListSerializer
        return OrdenTrabajoSerializer

    def perform_create(self, serializer):
        """Al crear, calcular automáticamente los consumos"""
        orden = serializer.save()
        orden.calcular_y_guardar_consumos()

    @action(detail=True, methods=['post'])
    def calcular_consumos(self, request, pk=None):
        """
        Recalcula los consumos de m² y costos para una orden
        """
        orden = self.get_object()
        try:
            resultado = orden.calcular_y_guardar_consumos()
            return Response(resultado)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=['post'])
    def calcular(self, request):
        """
        Endpoint para calcular consumo sin crear orden
        """
        serializer = CalculoConsumoSerializer(data=request.data)
        if serializer.is_valid():
            try:
                resultado = calcular_consumo_m2(**serializer.validated_data)
                return Response(resultado)
            except ValueError as e:
                return Response(
                    {'error': str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def validar_inventario(self, request, pk=None):
        """
        Valida si hay inventario disponible para producir
        """
        orden = self.get_object()
        try:
            resultado = validar_inventario_disponible(
                orden.estructura_caja_id,
                orden.cantidad_solicitada
            )
            return Response(resultado)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'])
    def iniciar(self, request, pk=None):
        """
        Inicia la producción de una orden
        """
        orden = self.get_object()
        try:
            orden.iniciar_produccion()
            return Response({
                'message': 'Orden iniciada correctamente',
                'estado': orden.estado_orden
            })
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'])
    def finalizar(self, request, pk=None):
        """
        Finaliza la producción de una orden
        """
        orden = self.get_object()
        try:
            orden.finalizar_produccion()
            return Response({
                'message': 'Orden finalizada correctamente',
                'estado': orden.estado_orden
            })
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'])
    def registrar_consumo(self, request, pk=None):
        """
        Registra el consumo de materias primas de la orden
        """
        orden = self.get_object()
        usuario = request.user.username if request.user.is_authenticated else 'Sistema'

        try:
            resultado = registrar_consumo_produccion(orden.id, usuario)
            return Response(resultado)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
