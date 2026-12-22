-- Use of the on-page samples ("Try the tools"): which sample, not who or what they drew.
CREATE TABLE IF NOT EXISTS demo_daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('demo_start', 'demo_done', 'demo_store_click')),
  path TEXT NOT NULL,
  tool TEXT NOT NULL CHECK (tool IN ('merge', 'split', 'compress', 'sign')),
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, event, path, tool)
);
