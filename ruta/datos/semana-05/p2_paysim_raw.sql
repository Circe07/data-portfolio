-- Semana 5 · Proyecto 2 · Plan B del miércoles: crear la tabla en bruto y cargar PaySim.
-- Antes: el CSV de Kaggle tiene que estar en C:\Users\Public\paysim.csv (ver semana 4, miércoles).
-- Cómo usarlo: pégalo en un editor de DBeaver y pulsa Alt+X. Tarda entre unos segundos y un par de minutos.

CREATE SCHEMA IF NOT EXISTS p2;

DROP TABLE IF EXISTS p2.paysim_raw;

CREATE TABLE p2.paysim_raw (
  step             INTEGER,        -- hora de la simulación (1 a 744)
  type             TEXT,           -- CASH_IN, CASH_OUT, DEBIT, PAYMENT o TRANSFER
  amount           NUMERIC(14,2),
  name_orig        TEXT,           -- cuenta de origen (C…)
  oldbalance_orig  NUMERIC(14,2),
  newbalance_orig  NUMERIC(14,2),
  name_dest        TEXT,           -- cuenta de destino (C… cliente, M… comercio)
  oldbalance_dest  NUMERIC(14,2),
  newbalance_dest  NUMERIC(14,2),
  is_fraud         SMALLINT,       -- 1 = fraude
  is_flagged_fraud SMALLINT        -- 1 = marcada por la regla del sistema (más de 200.000 de una vez)
);

-- Las barras van hacia la derecha, también en Windows.
COPY p2.paysim_raw FROM 'C:/Users/Public/paysim.csv' WITH (FORMAT csv, HEADER true);

-- Comprobación: debe dar 6362620.
SELECT COUNT(*) AS filas FROM p2.paysim_raw;
