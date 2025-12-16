"""
Serializers para el módulo de Productos
"""
from rest_framework import serializers
from .models import MateriaPrima, EstructuraCaja, CapaCarton, Herramienta


class MateriaPrimaSerializer(serializers.ModelSerializer):
    tipo_material_display = serializers.CharField(source='get_tipo_material_display', read_only=True)
    unidad_medida_display = serializers.CharField(source='get_unidad_medida_compra_display', read_only=True)

    class Meta:
        model = MateriaPrima
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class CapaCartonSerializer(serializers.ModelSerializer):
    materia_prima_detalle = MateriaPrimaSerializer(source='materia_prima', read_only=True)
    tipo_capa_display = serializers.CharField(source='get_tipo_capa_display', read_only=True)

    class Meta:
        model = CapaCarton
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class EstructuraCajaSerializer(serializers.ModelSerializer):
    capas = CapaCartonSerializer(many=True, read_only=True)
    tipo_caja_display = serializers.CharField(source='get_tipo_caja_display', read_only=True)
    area_desarrollo_m2 = serializers.SerializerMethodField()

    class Meta:
        model = EstructuraCaja
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

    def get_area_desarrollo_m2(self, obj):
        return obj.calcular_area_desarrollo()


class EstructuraCajaListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listados"""
    tipo_caja_display = serializers.CharField(source='get_tipo_caja_display', read_only=True)
    num_capas = serializers.SerializerMethodField()

    class Meta:
        model = EstructuraCaja
        fields = [
            'id', 'codigo_estructura', 'nombre_estructura', 'tipo_caja',
            'tipo_caja_display', 'dimension_largo', 'dimension_ancho',
            'dimension_alto', 'factor_merma', 'activo', 'num_capas'
        ]

    def get_num_capas(self, obj):
        return obj.capas.count()


class HerramientaSerializer(serializers.ModelSerializer):
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    estructura_asociada_detalle = EstructuraCajaListSerializer(
        source='estructura_asociada',
        read_only=True
    )

    class Meta:
        model = Herramienta
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']
