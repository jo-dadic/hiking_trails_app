-- Up Migration
ALTER TABLE trails
  ADD COLUMN elevation_gain_meters INTEGER
  CHECK (elevation_gain_meters >= 0);

-- Down Migration
ALTER TABLE trails DROP COLUMN elevation_gain_meters;
