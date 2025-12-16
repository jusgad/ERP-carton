"""
URLs para el módulo de Productos
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'materias-primas', views.MateriaPrimaViewSet, basename='materia-prima')
router.register(r'estructuras', views.EstructuraCajaViewSet, basename='estructura-caja')
router.register(r'capas', views.CapaCartonViewSet, basename='capa-carton')
router.register(r'herramientas', views.HerramientaViewSet, basename='herramienta')

urlpatterns = [
    path('', include(router.urls)),
]
