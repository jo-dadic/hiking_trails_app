-- Up Migration
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS difficulty_levels (
  id SERIAL PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  label VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS trails (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(255) NOT NULL,
  difficulty_id INTEGER NOT NULL REFERENCES difficulty_levels(id),
  distance_km NUMERIC(6, 2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trail_id INTEGER NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO difficulty_levels (code, label) VALUES
  ('easy', 'Easy'),
  ('medium', 'Medium'),
  ('hard', 'Hard')
ON CONFLICT (code) DO NOTHING;

-- Down Migration
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS trails;
DROP TABLE IF EXISTS difficulty_levels;
DROP TABLE IF EXISTS users;
