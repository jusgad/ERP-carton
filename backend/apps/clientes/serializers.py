"""
Serializers para el módulo de Clientes
"""
from rest_framework import serializers
from .models import Cliente, Proveedor


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class ProveedorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proveedor
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']
