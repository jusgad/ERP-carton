"""
Módulo de Inventario
Gestiona el inventario de materias primas con trazabilidad completa
"""
from django.db import models
from django.core.validators import MinValueValidator
from apps.core.models import TimeStampedModel
from apps.productos.models import MateriaPrima
from apps.clientes.models import Proveedor


class InventarioMP(TimeStampedModel):
    """
    Registro de inventario de materia prima con trazabilidad por lote/bobina
    """
    materia_prima = models.ForeignKey(
        MateriaPrima,
        on_delete=models.PROTECT,
        related_name='inventarios',
        verbose_name='Materia Prima'
    )
    proveedor = models.ForeignKey(
        Proveedor,
        on_delete=models.PROTECT,
        related_name='suministros',
        verbose_name='Proveedor'
    )

    # Trazabilidad obligatoria
    lote_bobina = models.CharField(
        'Lote/Bobina',
        max_length=50,
        help_text='Identificador único del lote o bobina (OBLIGATORIO para trazabilidad)'
    )

    # Cantidades
    cantidad_inicial = models.DecimalField(
        'Cantidad Inicial',
        max_digits=12,
        decimal_places=3,
        validators=[MinValueValidator(0)]
    )
    cantidad_actual = models.DecimalField(
        'Cantidad Actual',
        max_digits=12,
        decimal_places=3,
        validators=[MinValueValidator(0)]
    )
    unidad_inventario = models.CharField(
        'Unidad de Inventario',
        max_length=10,
        help_text='Kg, m², Lt, etc.'
    )

    # Atributos críticos para cartón
    ancho_bobina_mm = models.DecimalField(
        'Ancho Bobina (mm)',
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text='Ancho de la bobina en milímetros (para papeles)'
    )
    peso_gramaje = models.DecimalField(
        'Gramaje (g/m²)',
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text='Peso en gramos por metro cuadrado'
    )

    # Control de fechas
    fecha_ingreso = models.DateField('Fecha de Ingreso')
    fecha_vencimiento = models.DateField('Fecha de Vencimiento', null=True, blank=True)

    # Ubicación física
    ubicacion_almacen = models.CharField('Ubicación en Almacén', max_length=100)

    # Costos
    costo_unitario_compra = models.DecimalField(
        'Costo Unitario de Compra',
        max_digits=12,
        decimal_places=4,
        validators=[MinValueValidator(0)]
    )

    # Estado
    bloqueado = models.BooleanField(
        'Bloqueado',
        default=False,
        help_text='Inventario bloqueado por calidad u otra razón'
    )
    motivo_bloqueo = models.CharField('Motivo de Bloqueo', max_length=300, blank=True)

    observaciones = models.TextField('Observaciones', blank=True)

    class Meta:
        verbose_name = 'Inventario de Materia Prima'
        verbose_name_plural = 'Inventarios de Materias Primas'
        ordering = ['-fecha_ingreso', 'lote_bobina']
        unique_together = [['materia_prima', 'lote_bobina', 'proveedor']]

    def __str__(self):
        return f"{self.materia_prima.codigo_mp} - Lote: {self.lote_bobina} ({self.cantidad_actual} {self.unidad_inventario})"

    def tiene_stock_disponible(self, cantidad_requerida):
        """
        Verifica si hay stock disponible suficiente
        """
        return not self.bloqueado and self.cantidad_actual >= cantidad_requerida

    def consumir_inventario(self, cantidad):
        """
        Reduce el inventario actual
        """
        if cantidad > self.cantidad_actual:
            raise ValueError(f"Cantidad insuficiente. Disponible: {self.cantidad_actual}")

        self.cantidad_actual -= cantidad
        self.save()
        return True


class MovimientoInventario(TimeStampedModel):
    """
    Registro de todos los movimientos de inventario para trazabilidad completa
    """
    TIPO_MOVIMIENTO_CHOICES = [
        ('ENTRADA', 'Entrada'),
        ('SALIDA', 'Salida por Producción'),
        ('AJUSTE_POSITIVO', 'Ajuste Positivo'),
        ('AJUSTE_NEGATIVO', 'Ajuste Negativo'),
        ('DEVOLUCION', 'Devolución'),
        ('MERMA', 'Merma/Desperdicio'),
        ('TRANSFERENCIA', 'Transferencia'),
    ]

    inventario_mp = models.ForeignKey(
        InventarioMP,
        on_delete=models.PROTECT,
        related_name='movimientos',
        verbose_name='Inventario MP'
    )

    tipo_movimiento = models.CharField('Tipo de Movimiento', max_length=20, choices=TIPO_MOVIMIENTO_CHOICES)
    cantidad = models.DecimalField(
        'Cantidad',
        max_digits=12,
        decimal_places=3,
        validators=[MinValueValidator(0)]
    )

    # Trazabilidad
    orden_trabajo = models.ForeignKey(
        'produccion.OrdenTrabajo',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='consumos_mp',
        verbose_name='Orden de Trabajo'
    )
    referencia = models.CharField(
        'Referencia',
        max_length=100,
        help_text='Número de documento de referencia (ej. Factura, OC, etc.)'
    )

    fecha_movimiento = models.DateTimeField('Fecha de Movimiento', auto_now_add=True)

    # Usuario responsable (se puede integrar con Django User)
    usuario_responsable = models.CharField('Usuario Responsable', max_length=100)

    observaciones = models.TextField('Observaciones', blank=True)

    class Meta:
        verbose_name = 'Movimiento de Inventario'
        verbose_name_plural = 'Movimientos de Inventario'
        ordering = ['-fecha_movimiento']
        indexes = [
            models.Index(fields=['-fecha_movimiento']),
            models.Index(fields=['tipo_movimiento']),
            models.Index(fields=['inventario_mp', '-fecha_movimiento']),
        ]

    def __str__(self):
        return f"{self.tipo_movimiento} - {self.cantidad} {self.inventario_mp.unidad_inventario} - {self.fecha_movimiento.strftime('%Y-%m-%d %H:%M')}"
