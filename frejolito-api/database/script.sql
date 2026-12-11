-- Database: frejolito_bd

DROP DATABASE IF EXISTS frejolito_bd;

CREATE DATABASE frejolito_bd
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Peru.1252'
    LC_CTYPE = 'Spanish_Peru.1252'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;


	-- 1. Usuarios del sistema (Meseros, Cocina, Caja/Admin)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    pin_acceso VARCHAR(6) UNIQUE NOT NULL, -- PIN rápido para celulares/tablets
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('MESERO', 'COCINA', 'CAJA', 'ADMIN')),
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Mesas del restaurante
CREATE TABLE mesas (
    id SERIAL PRIMARY KEY,
    numero VARCHAR(10) UNIQUE NOT NULL, -- Ej: 'M-01', 'TERRAZA-1'
    capacidad INT NOT NULL DEFAULT 4,
    estado VARCHAR(20) NOT NULL DEFAULT 'LIBRE' 
        CHECK (estado IN ('LIBRE', 'OCUPADA', 'POR_COBRAR')),
    mesero_asignado_id INT REFERENCES usuarios(id) ON DELETE SET NULL
);

-- 3. Categorías del menú
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL, -- Ej: Entradas, Fondos, Bebidas
    area_preparacion VARCHAR(20) NOT NULL DEFAULT 'COCINA' 
        CHECK (area_preparacion IN ('COCINA', 'BARRA')) -- Útil para rutear tickets
);

-- 4. Productos / Platos del menú
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    categoria_id INT NOT NULL REFERENCES categorias(id),
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    disponible BOOLEAN DEFAULT TRUE
);

-- 5. Cabecera de Pedido (Cuenta abierta por mesa)
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    mesa_id INT NOT NULL REFERENCES mesas(id),
    mesero_id INT NOT NULL REFERENCES usuarios(id),
    estado VARCHAR(20) NOT NULL DEFAULT 'ABIERTO' 
        CHECK (estado IN ('ABIERTO', 'PAGADO', 'CANCELADO')),
    total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cerrado_en TIMESTAMP
);

-- 6. Detalle del Pedido (Cada plato pedido y sus observaciones)
CREATE TABLE detalle_pedidos (
    id SERIAL PRIMARY KEY,
    pedido_id INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id),
    cantidad INT NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10, 2) NOT NULL, -- Guarda el precio histórico del momento
    notas VARCHAR(255), -- Ej: "Sin cebolla", "Término medio", "Para llevar"
    estado_cocina VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' 
        CHECK (estado_cocina IN ('PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO')),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Insertar personal
INSERT INTO usuarios (nombre, pin_acceso, rol) VALUES
('Carlos Mendoza', '1111', 'MESERO'),
('Lucía Torres', '2222', 'MESERO'),
('Chef Roberto', '3333', 'COCINA'),
('Ana Caja', '4444', 'CAJA');

-- Insertar mesas (2 libres, 1 ocupada por Carlos)
INSERT INTO mesas (numero, capacidad, estado, mesero_asignado_id) VALUES
('Mesa 1', 4, 'LIBRE', NULL),
('Mesa 2', 2, 'OCUPADA', 1),
('Mesa 3', 6, 'LIBRE', NULL),
('Barra 1', 2, 'LIBRE', NULL);

-- Insertar categorías
INSERT INTO categorias (nombre, area_preparacion) VALUES
('Entradas', 'COCINA'),
('Platos de Fondo', 'COCINA'),
('Bebidas', 'BARRA');

-- Insertar productos (Precios referenciales en Soles S/)
INSERT INTO productos (categoria_id, nombre, descripcion, precio, disponible) VALUES
(1, 'Ceviche Clásico', 'Pescado fresco del día, limón, cebolla roja y camote', 32.00, TRUE),
(1, 'Tequeños de Queso (6 unid.)', 'Acompañados de salsa guacamole', 18.00, TRUE),
(2, 'Lomo Saltado', 'Trozos de lomo fino flambeados con papas fritas y arroz', 38.00, TRUE),
(2, 'Arroz con Mariscos', 'Arroz aderezado con mixtura de mariscos y zarza criolla', 35.00, TRUE),
(3, 'Jarra de Chicha Morada (1L)', 'Maíz morado natural con limón y canela', 15.00, TRUE),
(3, 'Inca Kola 500ml', 'Botella helada', 6.00, TRUE);

-- Simular un pedido abierto en la Mesa 2 tomado por Carlos (id=1)
INSERT INTO pedidos (mesa_id, mesero_id, estado, total) VALUES
(2, 1, 'ABIERTO', 85.00);

-- Agregar los platos de ese pedido
INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario, notas, estado_cocina) VALUES
(1, 1, 1, 32.00, 'Poco ají', 'LISTO'),             -- Ceviche listo para recoger
(1, 3, 1, 38.00, 'Carne bien cocida', 'EN_PREPARACION'), -- Lomo cocinándose
(1, 5, 1, 15.00, 'Con bastante hielo', 'ENTREGADO');     -- Chicha ya en mesa


