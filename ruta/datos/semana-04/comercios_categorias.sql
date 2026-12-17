-- Semana 4 · Dos tablas nuevas para practicar JOINs con tus movimientos.
-- Antes tienes que tener la tabla movimientos de la semana 3 (si no, ejecuta datos/semana-03/movimientos.sql).
-- Cómo usarlo: pégalo en un editor de DBeaver y pulsa Alt+X (ejecutar script). Se puede repetir sin problema.

DROP TABLE IF EXISTS comercios;
DROP TABLE IF EXISTS categorias;

-- Catálogo de comercios: por dónde pagas en cada uno.
-- Ojo: a propósito falta un comercio que sí está en tus movimientos, y hay 3 que no has usado nunca.
CREATE TABLE comercios (
  comercio  TEXT PRIMARY KEY,
  categoria TEXT NOT NULL,
  canal     TEXT NOT NULL   -- Tienda, Online, Domiciliación o Transferencia
);

INSERT INTO comercios (comercio, categoria, canal) VALUES
  ('Alquiler', 'Vivienda', 'Domiciliación'),
  ('Aigües de Barcelona', 'Facturas', 'Domiciliación'),
  ('Endesa', 'Facturas', 'Domiciliación'),
  ('Movistar', 'Facturas', 'Domiciliación'),
  ('Gimnasio DiR', 'Suscripciones', 'Domiciliación'),
  ('Netflix', 'Suscripciones', 'Online'),
  ('Spotify', 'Suscripciones', 'Online'),
  ('Amazon', 'Compras', 'Online'),
  ('Glovo', 'Restaurantes', 'Online'),
  ('Zara', 'Compras', 'Tienda'),
  ('Bar Pepe', 'Restaurantes', 'Tienda'),
  ('Mercadona', 'Supermercado', 'Tienda'),
  ('Bonpreu', 'Supermercado', 'Tienda'),
  ('Lidl', 'Supermercado', 'Tienda'),
  ('Renfe', 'Transporte', 'Tienda'),
  ('TMB', 'Transporte', 'Tienda'),
  ('Repsol', 'Transporte', 'Tienda'),
  ('Bizum', 'Transferencias', 'Transferencia'),
  ('Nómina', 'Ingresos', 'Transferencia'),
  ('Carrefour', 'Supermercado', 'Tienda'),
  ('Decathlon', 'Compras', 'Tienda'),
  ('Uber', 'Transporte', 'Online');

-- Presupuesto mensual por categoría (euros). Ojo: faltan Transferencias e Ingresos, y Ocio no tiene movimientos.
CREATE TABLE categorias (
  categoria           TEXT PRIMARY KEY,
  grupo               TEXT NOT NULL,          -- Fijo o Variable
  presupuesto_mensual NUMERIC(8,2) NOT NULL
);

INSERT INTO categorias (categoria, grupo, presupuesto_mensual) VALUES
  ('Vivienda', 'Fijo', 850),
  ('Facturas', 'Fijo', 110),
  ('Suscripciones', 'Fijo', 75),
  ('Supermercado', 'Variable', 450),
  ('Restaurantes', 'Variable', 150),
  ('Compras', 'Variable', 150),
  ('Transporte', 'Variable', 140),
  ('Salud', 'Variable', 30),
  ('Ocio', 'Variable', 100);

-- Comprobación: debe dar 22 comercios y 9 categorías.
SELECT (SELECT COUNT(*) FROM comercios) AS comercios, (SELECT COUNT(*) FROM categorias) AS categorias;
