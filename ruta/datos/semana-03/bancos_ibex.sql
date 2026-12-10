-- Semana 3 · Plan B del miércoles: los datos del proyecto 1 sin usar el asistente de importación.
-- Úsalo solo si el asistente de DBeaver te da problemas. Alt+X para ejecutarlo entero.

DROP TABLE IF EXISTS bancos;

CREATE TABLE bancos (
  banco        TEXT NOT NULL,
  ejercicio    INTEGER NOT NULL,
  concepto     TEXT NOT NULL,
  importe_meur NUMERIC(12,0) NOT NULL,
  PRIMARY KEY (banco, ejercicio, concepto)
);

INSERT INTO bancos (banco, ejercicio, concepto, importe_meur) VALUES
  ('Santander', 2023, 'Margen de intereses', 43261),
  ('Santander', 2023, 'Margen bruto', 57423),
  ('Santander', 2023, 'Gastos de explotación', 25425),
  ('Santander', 2023, 'Provisiones', 12458),
  ('Santander', 2023, 'Beneficio atribuido', 11076),
  ('Santander', 2024, 'Margen de intereses', 43787),
  ('Santander', 2024, 'Margen bruto', 58380),
  ('Santander', 2024, 'Gastos de explotación', 25149),
  ('Santander', 2024, 'Provisiones', 12333),
  ('Santander', 2024, 'Beneficio atribuido', 12574),
  ('Santander', 2025, 'Margen de intereses', 42348),
  ('Santander', 2025, 'Margen bruto', 58670),
  ('Santander', 2025, 'Gastos de explotación', 24711),
  ('Santander', 2025, 'Provisiones', 12411),
  ('Santander', 2025, 'Beneficio atribuido', 14101),
  ('BBVA', 2023, 'Margen de intereses', 23089),
  ('BBVA', 2023, 'Margen bruto', 29542),
  ('BBVA', 2023, 'Gastos de explotación', 12308),
  ('BBVA', 2023, 'Provisiones', 4428),
  ('BBVA', 2023, 'Beneficio atribuido', 8019),
  ('BBVA', 2024, 'Margen de intereses', 25267),
  ('BBVA', 2024, 'Margen bruto', 35481),
  ('BBVA', 2024, 'Gastos de explotación', 14193),
  ('BBVA', 2024, 'Provisiones', 5745),
  ('BBVA', 2024, 'Beneficio atribuido', 10054),
  ('BBVA', 2025, 'Margen de intereses', 26280),
  ('BBVA', 2025, 'Margen bruto', 36931),
  ('BBVA', 2025, 'Gastos de explotación', 14332),
  ('BBVA', 2025, 'Provisiones', 6073),
  ('BBVA', 2025, 'Beneficio atribuido', 10511),
  ('CaixaBank', 2023, 'Margen de intereses', 10113),
  ('CaixaBank', 2023, 'Margen bruto', 14231),
  ('CaixaBank', 2023, 'Gastos de explotación', 5822),
  ('CaixaBank', 2023, 'Provisiones', 1097),
  ('CaixaBank', 2023, 'Beneficio atribuido', 4816),
  ('CaixaBank', 2024, 'Margen de intereses', 11108),
  ('CaixaBank', 2024, 'Margen bruto', 15873),
  ('CaixaBank', 2024, 'Gastos de explotación', 6108),
  ('CaixaBank', 2024, 'Provisiones', 1056),
  ('CaixaBank', 2024, 'Beneficio atribuido', 5787),
  ('CaixaBank', 2025, 'Margen de intereses', 10671),
  ('CaixaBank', 2025, 'Margen bruto', 16270),
  ('CaixaBank', 2025, 'Gastos de explotación', 6415),
  ('CaixaBank', 2025, 'Provisiones', 903),
  ('CaixaBank', 2025, 'Beneficio atribuido', 5891);

SELECT COUNT(*) AS filas FROM bancos;  -- 45
