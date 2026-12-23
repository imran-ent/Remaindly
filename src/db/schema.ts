export const DB_NAME = 'remaidly.db';
export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('vehicles', 'home_batteries', 'bills', 'appliances', 'custom')),
  icon_key TEXT NOT NULL DEFAULT 'sparkles-outline',
  last_serviced_at TEXT NOT NULL,
  next_due_at TEXT NOT NULL,
  interval_value INTEGER NOT NULL CHECK (interval_value > 0),
  interval_unit TEXT NOT NULL CHECK (interval_unit IN ('days', 'weeks', 'months', 'years')),
  estimated_cost REAL,
  notes TEXT,
  reminder_offsets TEXT NOT NULL DEFAULT '["on_day"]',
  reminder_time TEXT NOT NULL DEFAULT '09:00',
  snoozed_until TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_items_next_due ON items (next_due_at);
CREATE INDEX IF NOT EXISTS idx_items_category ON items (category);

CREATE TABLE IF NOT EXISTS maintenance_history (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  completed_at TEXT NOT NULL,
  previous_due_at TEXT,
  next_due_at TEXT NOT NULL,
  cost REAL,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_history_item_completed
  ON maintenance_history (item_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS scheduled_notifications (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  offset_key TEXT NOT NULL,
  notification_identifier TEXT NOT NULL,
  fire_date TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_item
  ON scheduled_notifications (item_id);
`;
