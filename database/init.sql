-- Script de inicialización de base de datos
-- Este script se ejecuta automáticamente al crear el contenedor de PostgreSQL

-- Crear extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- Para búsquedas de texto similares

-- Crear usuario adicional si es necesario (opcional)
-- CREATE USER erp_user WITH PASSWORD 'secure_password';
-- GRANT ALL PRIVILEGES ON DATABASE erp_cajas TO erp_user;

-- Configurar búsqueda de texto en español
CREATE TEXT SEARCH CONFIGURATION spanish_config (COPY = spanish);

-- Índices adicionales se crearán automáticamente con Django migrations
