"""
Serializers para el módulo de Producción
"""
from rest_framework import serializers
from .models import OrdenTrabajo
from apps.clientes.serializers import ClienteSerializer
from apps.productos.serializers import EstructuraCajaListSerializer, HerramientaSerializer


class OrdenTrabajoSerializer(serializers.ModelSerializer):
    cliente_detalle = ClienteSerializer(source='cliente', read_only=True)
    estructura_detalle = EstructuraCajaListSerializer(source='estructura_caja', read_only=True)
    herramienta_detalle = HerramientaSerializer(source='herramienta', read_only=True)
    estado_display = serializers.CharField(source='get_estado_orden_display', read_only=True)
    prioridad_display = serializers.CharField(source='get_prioridad_display', read_only=True)
    progreso_porcentaje = serializers.SerializerMethodField()

    class Meta:
        model = OrdenTrabajo
        fields = '__all__'
        read_only_fields = [
            'numero_orden', 'fecha_creacion', 'm2_neto_calculado',
            'm2_bruto_calculado', 'costo_mp_estimado', 'created_at', 'updated_at'
        ]

    def get_progreso_porcentaje(self, obj):
        if obj.cantidad_solicitada > 0:
            return round((obj.cantidad_producida / obj.cantidad_solicitada) * 100, 2)
        return 0

    def create(self, validated_data):
        # Generar número de orden automáticamente
        import datetime
        fecha = datetime.datetime.now()
        ultimo_numero = OrdenTrabajo.objects.filter(
            numero_orden__startswith=f'OT-{fecha.year}'
        ).count()
        validated_data['numero_orden'] = f'OT-{fecha.year}{fecha.month:02d}-{ultimo_numero + 1:04d}'

        return super().create(validated_data)


class OrdenTrabajoListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listados"""
    cliente_nombre = serializers.CharField(source='cliente.nombre', read_only=True)
    estructura_nombre = serializers.CharField(source='estructura_caja.nombre_estructura', read_only=True)
    estado_display = serializers.CharField(source='get_estado_orden_display', read_only=True)
    prioridad_display = serializers.CharField(source='get_prioridad_display', read_only=True)

    class Meta:
        model = OrdenTrabajo
        fields = [
            'id', 'numero_orden', 'cliente_nombre', 'estructura_nombre',
            'cantidad_solicitada', 'cantidad_producida', 'estado_orden',
            'estado_display', 'prioridad', 'prioridad_display',
            'fecha_entrega_estimada', 'fecha_creacion'
        ]


class CalculoConsumoSerializer(serializers.Serializer):
    """Serializer para solicitud de cálculo de consumo"""
    estructura_caja_id = serializers.IntegerField()
    cantidad_solicitada = serializers.IntegerField(min_value=1)
    factor_merma_override = serializers.DecimalField(
        max_digits=4,
        decimal_places=2,
        required=False,
        allow_null=True
    )
