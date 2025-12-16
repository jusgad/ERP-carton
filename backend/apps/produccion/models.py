"""
Módulo de Producción
Gestiona órdenes de trabajo, cotizaciones y lógica de cálculo de consumos
"""
from django.db import models
from django.core.validators import MinValueValidator
from apps.core.models import TimeStampedModel
from apps.productos.models import EstructuraCaja, Herramienta
from apps.clientes.models import Cliente


class OrdenTrabajo(TimeStampedModel):
    """
    Orden de trabajo/producción para fabricación de cajas
    """
    ESTADO_CHOICES = [
        ('COTIZACION', 'Cotización'),
        ('PENDIENTE', 'Pendiente'),
        ('EN_PROCESO', 'En Proceso'),
        ('PAUSADA', 'Pausada'),
        ('FINALIZADA', 'Finalizada'),
        ('CANCELADA', 'Cancelada'),
    ]

    numero_orden = models.CharField('Número de Orden', max_length=30, unique=True)

    # Relaciones principales
    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.PROTECT,
        related_name='ordenes',
        verbose_name='Cliente'
    )
    estructura_caja = models.ForeignKey(
        EstructuraCaja,
        on_delete=models.PROTECT,
        related_name='ordenes',
        verbose_name='Estructura de Caja'
    )
    herramienta = models.ForeignKey(
        Herramienta,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='ordenes_utilizadas',
        verbose_name='Herramienta Utilizada'
    )

    # Cantidades
    cantidad_solicitada = models.PositiveIntegerField(
        'Cantidad Solicitada',
        validators=[MinValueValidator(1)]
    )
    cantidad_producida = models.PositiveIntegerField(
        'Cantidad Producida',
        default=0,
        validators=[MinValueValidator(0)]
    )

    # Fechas
    fecha_creacion = models.DateTimeField('Fecha de Creación', auto_now_add=True)
    fecha_entrega_estimada = models.DateField('Fecha de Entrega Estimada')
    fecha_inicio_produccion = models.DateTimeField('Fecha Inicio Producción', null=True, blank=True)
    fecha_finalizacion = models.DateTimeField('Fecha de Finalización', null=True, blank=True)

    # Estado
    estado_orden = models.CharField('Estado', max_length=15, choices=ESTADO_CHOICES, default='COTIZACION')

    # Cálculos de consumo (calculados automáticamente)
    m2_neto_calculado = models.DecimalField(
        'M² Neto Calculado',
        max_digits=12,
        decimal_places=4,
        null=True,
        blank=True,
        help_text='Metros cuadrados netos sin merma'
    )
    m2_bruto_calculado = models.DecimalField(
        'M² Bruto Calculado',
        max_digits=12,
        decimal_places=4,
        null=True,
        blank=True,
        help_text='Metros cuadrados con factor de merma incluido'
    )
    costo_mp_estimado = models.DecimalField(
        'Costo MP Estimado',
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Costo estimado de materia prima'
    )

    # Información adicional
    especificaciones = models.TextField('Especificaciones Adicionales', blank=True)
    notas_produccion = models.TextField('Notas de Producción', blank=True)

    # Prioridad
    PRIORIDAD_CHOICES = [
        ('BAJA', 'Baja'),
        ('NORMAL', 'Normal'),
        ('ALTA', 'Alta'),
        ('URGENTE', 'Urgente'),
    ]
    prioridad = models.CharField('Prioridad', max_length=10, choices=PRIORIDAD_CHOICES, default='NORMAL')

    class Meta:
        verbose_name = 'Orden de Trabajo'
        verbose_name_plural = 'Órdenes de Trabajo'
        ordering = ['-fecha_creacion', '-prioridad']
        indexes = [
            models.Index(fields=['estado_orden', '-fecha_creacion']),
            models.Index(fields=['cliente', '-fecha_creacion']),
            models.Index(fields=['-prioridad', 'fecha_entrega_estimada']),
        ]

    def __str__(self):
        return f"{self.numero_orden} - {self.cliente.nombre} ({self.cantidad_solicitada} pzas)"

    def calcular_y_guardar_consumos(self):
        """
        Calcula los consumos de m² y costos, y los guarda en la orden
        """
        from apps.produccion.services import calcular_consumo_m2

        resultado = calcular_consumo_m2(
            estructura_caja_id=self.estructura_caja_id,
            cantidad_solicitada=self.cantidad_solicitada
        )

        self.m2_neto_calculado = resultado['total_m2_neto']
        self.m2_bruto_calculado = resultado['total_m2_bruto']
        self.costo_mp_estimado = resultado['monto_estimado_mp']
        self.save()

        return resultado

    def iniciar_produccion(self):
        """
        Cambia el estado a EN_PROCESO
        """
        from django.utils import timezone

        if self.estado_orden not in ['PENDIENTE', 'PAUSADA']:
            raise ValueError(f"No se puede iniciar producción desde estado {self.estado_orden}")

        self.estado_orden = 'EN_PROCESO'
        if not self.fecha_inicio_produccion:
            self.fecha_inicio_produccion = timezone.now()
        self.save()

    def finalizar_produccion(self):
        """
        Cambia el estado a FINALIZADA
        """
        from django.utils import timezone

        if self.estado_orden != 'EN_PROCESO':
            raise ValueError("Solo se pueden finalizar órdenes en proceso")

        self.estado_orden = 'FINALIZADA'
        self.fecha_finalizacion = timezone.now()
        self.save()
