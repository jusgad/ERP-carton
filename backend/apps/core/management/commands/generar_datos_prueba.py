"""
Comando personalizado para generar datos de prueba
Uso: python manage.py generar_datos_prueba
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from decimal import Decimal
from datetime import date, timedelta

from apps.productos.models import MateriaPrima, EstructuraCaja, CapaCarton, Herramienta
from apps.clientes.models import Cliente, Proveedor
from apps.inventario.models import InventarioMP
from apps.produccion.models import OrdenTrabajo


class Command(BaseCommand):
    help = 'Genera datos de prueba para el ERP'

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('Generando datos de prueba...'))

        # Crear Materias Primas
        self.stdout.write('Creando materias primas...')
        mp_kraft = MateriaPrima.objects.create(
            codigo_mp='MP-001',
            nombre_mp='Papel Kraft 200g',
            tipo_material='PAPEL_KRAFT',
            unidad_medida_compra='KG',
            costo_unitario_base=Decimal('28.50'),
            descripcion='Papel kraft nacional de 200 g/m²'
        )

        mp_test = MateriaPrima.objects.create(
            codigo_mp='MP-002',
            nombre_mp='Papel Test 125g',
            tipo_material='PAPEL_TEST',
            unidad_medida_compra='KG',
            costo_unitario_base=Decimal('22.00'),
            descripcion='Papel test liner de 125 g/m²'
        )

        mp_onda_c = MateriaPrima.objects.create(
            codigo_mp='MP-003',
            nombre_mp='Onda C 125g',
            tipo_material='ONDA_C',
            unidad_medida_compra='KG',
            costo_unitario_base=Decimal('25.00'),
            descripcion='Flauta C de 125 g/m²'
        )

        mp_adhesivo = MateriaPrima.objects.create(
            codigo_mp='MP-004',
            nombre_mp='Adhesivo Almidón',
            tipo_material='ADHESIVO',
            unidad_medida_compra='KG',
            costo_unitario_base=Decimal('15.00'),
            descripcion='Adhesivo base almidón'
        )

        # Crear Proveedor
        self.stdout.write('Creando proveedor...')
        proveedor = Proveedor.objects.create(
            codigo_proveedor='PROV-001',
            nombre='Papeles del Norte S.A. de C.V.',
            rfc='PDN980101ABC',
            contacto='Ing. Juan Pérez',
            telefono='555-1234-5678',
            email='ventas@papelesdelnorte.com',
            tipo_suministro='Papel Kraft y Test',
            dias_entrega_promedio=7
        )

        # Crear Cliente
        self.stdout.write('Creando cliente...')
        cliente = Cliente.objects.create(
            codigo_cliente='CLI-001',
            nombre='Distribuidora de Alimentos del Centro S.A.',
            rfc='DAC950815XYZ',
            contacto='Lic. María González',
            telefono='555-9876-5432',
            email='compras@distralimentos.com',
            direccion_entrega='Av. Industrial 123, Parque Industrial Norte',
            limite_credito=Decimal('500000.00'),
            dias_credito=30
        )

        # Crear Estructura de Caja
        self.stdout.write('Creando estructura de caja...')
        estructura = EstructuraCaja.objects.create(
            codigo_estructura='EST-001',
            nombre_estructura='Caja Americana 40x30x25cm',
            tipo_caja='AMERICANA',
            dimension_largo=Decimal('400.00'),  # mm
            dimension_ancho=Decimal('300.00'),
            dimension_alto=Decimal('250.00'),
            factor_merma=Decimal('1.05'),
            notas_tecnicas='Caja estándar para productos de consumo'
        )

        # Crear Capas de Cartón
        self.stdout.write('Creando capas de cartón...')
        CapaCarton.objects.create(
            estructura_caja=estructura,
            materia_prima=mp_kraft,
            orden_capa=1,
            tipo_capa='LINER_EXT',
            gramaje=Decimal('200.00')
        )

        CapaCarton.objects.create(
            estructura_caja=estructura,
            materia_prima=mp_onda_c,
            orden_capa=2,
            tipo_capa='ONDA',
            gramaje=Decimal('125.00')
        )

        CapaCarton.objects.create(
            estructura_caja=estructura,
            materia_prima=mp_test,
            orden_capa=3,
            tipo_capa='LINER_INT',
            gramaje=Decimal('125.00')
        )

        # Crear Herramienta
        self.stdout.write('Creando herramienta...')
        herramienta = Herramienta.objects.create(
            tipo='TROQUEL',
            codigo_interno='TRQ-001',
            descripcion='Troquel para caja americana 40x30x25',
            ubicacion_almacen='Anaquel A-12',
            estado='DISPONIBLE',
            estructura_asociada=estructura
        )

        # Crear Inventario
        self.stdout.write('Creando inventario...')
        inv_kraft = InventarioMP.objects.create(
            materia_prima=mp_kraft,
            proveedor=proveedor,
            lote_bobina='BOB-2024-001',
            cantidad_inicial=Decimal('5000.000'),
            cantidad_actual=Decimal('5000.000'),
            unidad_inventario='KG',
            ancho_bobina_mm=Decimal('1600.00'),
            peso_gramaje=Decimal('200.00'),
            fecha_ingreso=date.today() - timedelta(days=5),
            ubicacion_almacen='Bodega A - Rack 3',
            costo_unitario_compra=Decimal('28.50')
        )

        inv_test = InventarioMP.objects.create(
            materia_prima=mp_test,
            proveedor=proveedor,
            lote_bobina='BOB-2024-002',
            cantidad_inicial=Decimal('3000.000'),
            cantidad_actual=Decimal('3000.000'),
            unidad_inventario='KG',
            ancho_bobina_mm=Decimal('1600.00'),
            peso_gramaje=Decimal('125.00'),
            fecha_ingreso=date.today() - timedelta(days=3),
            ubicacion_almacen='Bodega A - Rack 4',
            costo_unitario_compra=Decimal('22.00')
        )

        inv_onda = InventarioMP.objects.create(
            materia_prima=mp_onda_c,
            proveedor=proveedor,
            lote_bobina='BOB-2024-003',
            cantidad_inicial=Decimal('4000.000'),
            cantidad_actual=Decimal('4000.000'),
            unidad_inventario='KG',
            ancho_bobina_mm=Decimal('1600.00'),
            peso_gramaje=Decimal('125.00'),
            fecha_ingreso=date.today() - timedelta(days=2),
            ubicacion_almacen='Bodega A - Rack 5',
            costo_unitario_compra=Decimal('25.00')
        )

        # Crear Orden de Trabajo
        self.stdout.write('Creando orden de trabajo...')
        orden = OrdenTrabajo.objects.create(
            numero_orden=f'OT-{timezone.now().year}{timezone.now().month:02d}-0001',
            cliente=cliente,
            estructura_caja=estructura,
            herramienta=herramienta,
            cantidad_solicitada=5000,
            fecha_entrega_estimada=date.today() + timedelta(days=10),
            estado_orden='COTIZACION',
            prioridad='NORMAL',
            especificaciones='Impresión a 2 tintas: logo y código de barras'
        )

        # Calcular consumos
        orden.calcular_y_guardar_consumos()

        self.stdout.write(self.style.SUCCESS('\n✓ Datos de prueba generados exitosamente!\n'))
        self.stdout.write(self.style.SUCCESS('Resumen de datos creados:'))
        self.stdout.write(f'  - {MateriaPrima.objects.count()} Materias Primas')
        self.stdout.write(f'  - {EstructuraCaja.objects.count()} Estructura de Caja')
        self.stdout.write(f'  - {CapaCarton.objects.count()} Capas de Cartón')
        self.stdout.write(f'  - {Herramienta.objects.count()} Herramienta')
        self.stdout.write(f'  - {Cliente.objects.count()} Cliente')
        self.stdout.write(f'  - {Proveedor.objects.count()} Proveedor')
        self.stdout.write(f'  - {InventarioMP.objects.count()} Lotes en Inventario')
        self.stdout.write(f'  - {OrdenTrabajo.objects.count()} Orden de Trabajo')
        self.stdout.write(f'\nOrden de trabajo creada:')
        self.stdout.write(f'  Número: {orden.numero_orden}')
        self.stdout.write(f'  M² Netos: {orden.m2_neto_calculado}')
        self.stdout.write(f'  M² Brutos: {orden.m2_bruto_calculado}')
        self.stdout.write(f'  Costo estimado MP: ${orden.costo_mp_estimado}')
