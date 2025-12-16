"""
Módulo de Clientes y Proveedores
"""
from django.db import models
from apps.core.models import TimeStampedModel, SoftDeleteModel


class Cliente(TimeStampedModel, SoftDeleteModel):
    """
    Gestiona información de clientes
    """
    codigo_cliente = models.CharField('Código Cliente', max_length=20, unique=True)
    nombre = models.CharField('Nombre/Razón Social', max_length=300)
    rfc = models.CharField('RFC', max_length=13, blank=True)
    contacto = models.CharField('Contacto Principal', max_length=200, blank=True)
    telefono = models.CharField('Teléfono', max_length=20, blank=True)
    email = models.EmailField('Email', blank=True)
    direccion_entrega = models.TextField('Dirección de Entrega', blank=True)

    limite_credito = models.DecimalField(
        'Límite de Crédito',
        max_digits=12,
        decimal_places=2,
        default=0
    )
    dias_credito = models.PositiveSmallIntegerField('Días de Crédito', default=0)

    notas = models.TextField('Notas', blank=True)

    class Meta:
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'
        ordering = ['nombre']

    def __str__(self):
        return f"{self.codigo_cliente} - {self.nombre}"


class Proveedor(TimeStampedModel, SoftDeleteModel):
    """
    Gestiona información de proveedores
    """
    codigo_proveedor = models.CharField('Código Proveedor', max_length=20, unique=True)
    nombre = models.CharField('Nombre/Razón Social', max_length=300)
    rfc = models.CharField('RFC', max_length=13, blank=True)
    contacto = models.CharField('Contacto Principal', max_length=200, blank=True)
    telefono = models.CharField('Teléfono', max_length=20, blank=True)
    email = models.EmailField('Email', blank=True)
    direccion = models.TextField('Dirección', blank=True)

    # Especialidad del proveedor
    tipo_suministro = models.CharField(
        'Tipo de Suministro',
        max_length=200,
        help_text='Ej: Papel Kraft, Tintas, Adhesivos'
    )

    dias_entrega_promedio = models.PositiveSmallIntegerField(
        'Días de Entrega Promedio',
        default=7
    )

    notas = models.TextField('Notas', blank=True)

    class Meta:
        verbose_name = 'Proveedor'
        verbose_name_plural = 'Proveedores'
        ordering = ['nombre']

    def __str__(self):
        return f"{self.codigo_proveedor} - {self.nombre}"
