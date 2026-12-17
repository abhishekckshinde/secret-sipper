-- A party is one game night. Its id is the unguessable part of the link.
CREATE TABLE parties (
  id            TEXT PRIMARY KEY,
  pin_salt      TEXT NOT NULL,
  pin_hash      TEXT NOT NULL,                -- salted, peppered hash; the PIN itself is never stored
  game          TEXT NOT NULL DEFAULT '{}',   -- players, deck and position, as JSON
  fails         INTEGER NOT NULL DEFAULT 0,   -- wrong PINs in a row
  locked_until  INTEGER NOT NULL DEFAULT 0,   -- ms since epoch; joining refused until then
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);
CREATE INDEX parties_updated ON parties(updated_at);

-- Per-address counters for creating parties.
CREATE TABLE throttle (
  key           TEXT PRIMARY KEY,
  count         INTEGER NOT NULL,
  window_start  INTEGER NOT NULL
);
