CREATE TABLE IF NOT EXISTS homepage_counter (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total INTEGER NOT NULL CHECK (total >= 0)
);
INSERT OR IGNORE INTO homepage_counter (id, total) VALUES (1, 0);
