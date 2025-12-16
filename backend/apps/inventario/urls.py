"""
URLs para el módulo de Inventario
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'stock', views.InventarioMPViewSet, basename='inventario-mp')
router.register(r'movimientos', views.MovimientoInventarioViewSet, basename='movimiento-inventario')

urlpatterns = [
    path('', include(router.urls)),
]
