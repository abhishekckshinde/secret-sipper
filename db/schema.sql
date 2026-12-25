-- Secret Sipper question bank. Safe to re-run.
--
-- `pack` is NULL for the free deck; paid packs (stage 5) set it, and
-- /api/deck serves only rows where it is NULL.

CREATE TABLE IF NOT EXISTS cards (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN (
               'never', 'likely', 'truth', 'dare', 'trick', 'first',
               'timed', 'mission', 'rule', 'round', 'water')),
  text       TEXT NOT NULL CHECK (length(trim(text)) > 0),
  level      TEXT NOT NULL DEFAULT 'mild' CHECK (level IN ('mild', 'cheeky')),
  answer     TEXT,
  seconds    INTEGER CHECK (seconds IS NULL OR seconds BETWEEN 5 AND 600),
  pack       TEXT,
  active     INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (kind <> 'trick' OR answer IS NOT NULL),
  CHECK (kind <> 'timed' OR seconds IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS cards_deck ON cards (active, pack, kind);
