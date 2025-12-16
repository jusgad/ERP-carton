"""
Módulo de Productos y Estructuras
Gestiona materias primas, estructuras de cajas, capas de cartón y herramientas
"""
from django.db import models
from django.core.validators import MinValueValidator
from apps.core.models import TimeStampedModel, SoftDeleteModel


class MateriaPrima(TimeStampedModel, SoftDeleteModel):
    """
    Maestro de materias primas (papeles, adhesivos, tintas, etc.)
    """
    TIPO_MATERIAL_CHOICES = [
        ('PAPEL_KRAFT', 'Papel Kraft'),
        ('PAPEL_TEST', 'Papel Test'),
        ('PAPEL_BLANCO', 'Papel Blanco'),
        ('ONDA_C', 'Onda C (Flauta)'),
        ('ONDA_B', 'Onda B (Flauta)'),
        ('ONDA_E', 'Onda E (Flauta)'),
        ('ADHESIVO', 'Adhesivo'),
        ('TINTA', 'Tinta'),
        ('OTRO', 'Otro'),
    ]

    UNIDAD_MEDIDA_CHOICES = [
        ('KG', 'Kilogramos'),
        ('M2', 'Metros Cuadrados'),
        ('LT', 'Litros'),
        ('PZA', 'Piezas'),
    ]

    codigo_mp = models.CharField('Código MP', max_length=20, unique=True)
    nombre_mp = models.CharField('Nombre', max_length=200)
    tipo_material = models.CharField('Tipo de Material', max_length=20, choices=TIPO_MATERIAL_CHOICES)
    unidad_medida_compra = models.CharField('Unidad de Medida', max_length=10, choices=UNIDAD_MEDIDA_CHOICES)
    costo_unitario_base = models.DecimalField(
        'Costo Unitario Base',
        max_digits=12,
        decimal_places=4,
        validators=[MinValueValidator(0)]
    )
    descripcion = models.TextField('Descripción', blank=True)

    class Meta:
        verbose_name = 'Materia Prima'
        verbose_name_plural = 'Materias Primas'
        ordering = ['codigo_mp']

    def __str__(self):
        return f"{self.codigo_mp} - {self.nombre_mp}"


class EstructuraCaja(TimeStampedModel, SoftDeleteModel):
    """
    Define la estructura y dimensiones de cada tipo de caja
    """
    TIPO_CAJA_CHOICES = [
        ('AMERICANA', 'Caja Americana (Regular Slotted Container)'),
        ('TROQUELADA', 'Caja Troquelada'),
        ('MEDIA_ONDA', 'Caja Media Onda'),
        ('DOBLE_ONDA', 'Caja Doble Onda'),
        ('TRIPLE_ONDA', 'Caja Triple Onda'),
        ('DISPLAY', 'Display Expositor'),
        ('OTRA', 'Otra Configuración'),
    ]

    codigo_estructura = models.CharField('Código Estructura', max_length=30, unique=True)
    nombre_estructura = models.CharField('Nombre', max_length=200)
    tipo_caja = models.CharField('Tipo de Caja', max_length=20, choices=TIPO_CAJA_CHOICES)

    # Dimensiones internas en milímetros
    dimension_largo = models.DecimalField(
        'Largo (mm)',
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text='Dimensión interna del largo en milímetros'
    )
    dimension_ancho = models.DecimalField(
        'Ancho (mm)',
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text='Dimensión interna del ancho en milímetros'
    )
    dimension_alto = models.DecimalField(
        'Alto (mm)',
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text='Dimensión interna del alto en milímetros'
    )

    # Factor de merma/desperdicio (ej. 1.05 = 5% de merma)
    factor_merma = models.DecimalField(
        'Factor de Merma',
        max_digits=4,
        decimal_places=2,
        default=1.05,
        validators=[MinValueValidator(1.0)],
        help_text='Factor multiplicador para merma (1.05 = 5% desperdicio)'
    )

    # Fórmula para cálculo de área (opcional, puede ser calculada)
    formula_area = models.TextField(
        'Fórmula de Área',
        blank=True,
        help_text='Fórmula específica para cálculo de m² (opcional)'
    )

    notas_tecnicas = models.TextField('Notas Técnicas', blank=True)

    class Meta:
        verbose_name = 'Estructura de Caja'
        verbose_name_plural = 'Estructuras de Cajas'
        ordering = ['codigo_estructura']

    def __str__(self):
        return f"{self.codigo_estructura} - {self.nombre_estructura} ({self.tipo_caja})"

    def calcular_area_desarrollo(self):
        """
        Calcula el área de desarrollo de la caja en m²
        Fórmula básica para caja americana: 2*(L+A)*(A+H)
        """
        largo_m = float(self.dimension_largo) / 1000
        ancho_m = float(self.dimension_ancho) / 1000
        alto_m = float(self.dimension_alto) / 1000

        if self.tipo_caja == 'AMERICANA':
            # Área de desarrollo aproximada para caja americana
            area_m2 = (largo_m + ancho_m) * 2 * (ancho_m + alto_m)
        else:
            # Fórmula genérica simplificada
            perimetro = 2 * (largo_m + ancho_m)
            area_m2 = perimetro * (ancho_m + alto_m)

        return round(area_m2, 4)


class CapaCarton(TimeStampedModel):
    """
    Define las capas de cartón que componen una estructura
    (ej. Papel exterior, Onda, Papel interior)
    """
    TIPO_CAPA_CHOICES = [
        ('LINER_EXT', 'Liner Exterior'),
        ('ONDA', 'Onda/Flauta'),
        ('LINER_INT', 'Liner Interior'),
        ('MEDIUM', 'Medium'),
    ]

    estructura_caja = models.ForeignKey(
        EstructuraCaja,
        on_delete=models.CASCADE,
        related_name='capas',
        verbose_name='Estructura de Caja'
    )
    materia_prima = models.ForeignKey(
        MateriaPrima,
        on_delete=models.PROTECT,
        related_name='capas_utilizadas',
        verbose_name='Materia Prima'
    )

    orden_capa = models.PositiveSmallIntegerField(
        'Orden de Capa',
        help_text='Orden de la capa desde el exterior (1=exterior, 2=onda, 3=interior)'
    )
    tipo_capa = models.CharField('Tipo de Capa', max_length=15, choices=TIPO_CAPA_CHOICES)
    gramaje = models.DecimalField(
        'Gramaje (g/m²)',
        max_digits=6,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text='Peso en gramos por metro cuadrado'
    )

    class Meta:
        verbose_name = 'Capa de Cartón'
        verbose_name_plural = 'Capas de Cartón'
        ordering = ['estructura_caja', 'orden_capa']
        unique_together = [['estructura_caja', 'orden_capa']]

    def __str__(self):
        return f"{self.estructura_caja.codigo_estructura} - Capa {self.orden_capa}: {self.tipo_capa}"


class Herramienta(TimeStampedModel, SoftDeleteModel):
    """
    Gestiona herramientas de producción (troqueles, clichés, etc.)
    """
    TIPO_HERRAMIENTA_CHOICES = [
        ('TROQUEL', 'Troquel'),
        ('CLICHE', 'Cliché de Impresión'),
        ('MATRIZ', 'Matriz'),
        ('MOLDE', 'Molde'),
        ('OTRO', 'Otro'),
    ]

    ESTADO_CHOICES = [
        ('DISPONIBLE', 'Disponible'),
        ('EN_USO', 'En Uso'),
        ('MANTENIMIENTO', 'En Mantenimiento'),
        ('REPARACION', 'En Reparación'),
        ('BAJA', 'Dado de Baja'),
    ]

    tipo = models.CharField('Tipo', max_length=20, choices=TIPO_HERRAMIENTA_CHOICES)
    codigo_interno = models.CharField('Código Interno', max_length=30, unique=True)
    descripcion = models.CharField('Descripción', max_length=300)
    ubicacion_almacen = models.CharField('Ubicación en Almacén', max_length=100)
    estado = models.CharField('Estado', max_length=20, choices=ESTADO_CHOICES, default='DISPONIBLE')

    fecha_ultimo_mant = models.DateField('Fecha Último Mantenimiento', null=True, blank=True)
    fecha_proximo_mant = models.DateField('Fecha Próximo Mantenimiento', null=True, blank=True)

    # Relación opcional con estructura (si la herramienta es específica)
    estructura_asociada = models.ForeignKey(
        EstructuraCaja,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='herramientas',
        verbose_name='Estructura Asociada'
    )

    observaciones = models.TextField('Observaciones', blank=True)

    class Meta:
        verbose_name = 'Herramienta'
        verbose_name_plural = 'Herramientas'
        ordering = ['codigo_interno']

    def __str__(self):
        return f"{self.codigo_interno} - {self.tipo}"
