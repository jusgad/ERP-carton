"""
Serializers para el módulo de Inventario
"""
from rest_framework import serializers
from .models import InventarioMP, MovimientoInventario
from apps.productos.serializers import MateriaPrimaSerializer
from apps.clientes.serializers import ProveedorSerializer


class InventarioMPSerializer(serializers.ModelSerializer):
    materia_prima_detalle = MateriaPrimaSerializer(source='materia_prima', read_only=True)
    proveedor_detalle = ProveedorSerializer(source='proveedor', read_only=True)
    porcentaje_utilizado = serializers.SerializerMethodField()

    class Meta:
        model = InventarioMP
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

    def get_porcentaje_utilizado(self, obj):
        if obj.cantidad_inicial > 0:
            return round(
                ((obj.cantidad_inicial - obj.cantidad_actual) / obj.cantidad_inicial) * 100,
                2
            )
        return 0


class InventarioMPListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listados"""
    materia_prima_codigo = serializers.CharField(source='materia_prima.codigo_mp', read_only=True)
    materia_prima_nombre = serializers.CharField(source='materia_prima.nombre_mp', read_only=True)
    proveedor_nombre = serializers.CharField(source='proveedor.nombre', read_only=True)

    class Meta:
        model = InventarioMP
        fields = [
            'id', 'materia_prima_codigo', 'materia_prima_nombre',
            'lote_bobina', 'cantidad_actual', 'unidad_inventario',
            'proveedor_nombre', 'fecha_ingreso', 'ubicacion_almacen', 'bloqueado'
        ]


class MovimientoInventarioSerializer(serializers.ModelSerializer):
    inventario_detalle = InventarioMPListSerializer(source='inventario_mp', read_only=True)
    tipo_display = serializers.CharField(source='get_tipo_movimiento_display', read_only=True)
    orden_trabajo_numero = serializers.CharField(
        source='orden_trabajo.numero_orden',
        read_only=True
    )

    class Meta:
        model = MovimientoInventario
        fields = '__all__'
        read_only_fields = ['fecha_movimiento', 'created_at', 'updated_at']
