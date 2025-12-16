"""
Modelos base abstractos para el ERP
"""
from django.db import models
from django.utils import timezone


class TimeStampedModel(models.Model):
    """
    Modelo abstracto que proporciona campos de auditoría
    """
    created_at = models.DateTimeField('Fecha de Creación', auto_now_add=True)
    updated_at = models.DateTimeField('Fecha de Actualización', auto_now=True)

    class Meta:
        abstract = True


class SoftDeleteModel(models.Model):
    """
    Modelo abstracto para eliminación lógica
    """
    activo = models.BooleanField('Activo', default=True)
    fecha_eliminacion = models.DateTimeField('Fecha de Eliminación', null=True, blank=True)

    def soft_delete(self):
        """Realiza eliminación lógica"""
        self.activo = False
        self.fecha_eliminacion = timezone.now()
        self.save()

    class Meta:
        abstract = True
