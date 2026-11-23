CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE difficulty_levels (
  id SERIAL PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  label VARCHAR(50) NOT NULL
);

CREATE TABLE trails (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(255) NOT NULL,
  difficulty_id INTEGER NOT NULL REFERENCES difficulty_levels(id),
  distance_km NUMERIC(6, 2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  elevation_gain_meters INTEGER CHECK (elevation_gain_meters >= 0),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trail_id INTEGER NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO difficulty_levels (code, label) VALUES
  ('easy', 'Easy'),
  ('medium', 'Medium'),
  ('hard', 'Hard');
