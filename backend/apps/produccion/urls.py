"""
URLs para el módulo de Producción
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'ordenes', views.OrdenTrabajoViewSet, basename='orden-trabajo')

urlpatterns = [
    path('', include(router.urls)),
]
