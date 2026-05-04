require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  phone       TEXT UNIQUE NOT NULL,
  name        TEXT,
  avatar_color TEXT DEFAULT '#2D6A4F',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id         TEXT PRIMARY KEY,
  phone      TEXT NOT NULL,
  code       TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used       BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS groups (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  description         TEXT,
  admin_id            TEXT NOT NULL REFERENCES users(id),
  contribution_amount INTEGER NOT NULL,
  cycle_day           INTEGER NOT NULL DEFAULT 1,
  max_members         INTEGER NOT NULL DEFAULT 10,
  invite_code         TEXT UNIQUE NOT NULL,
  status              TEXT DEFAULT 'active',
  current_cycle       INTEGER DEFAULT 1,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS group_members (
  id             TEXT PRIMARY KEY,
  group_id       TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id        TEXT NOT NULL REFERENCES users(id),
  order_position INTEGER NOT NULL,
  joined_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id),
  UNIQUE(group_id, order_position)
);

CREATE TABLE IF NOT EXISTS payments (
  id           TEXT PRIMARY KEY,
  group_id     TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  payer_id     TEXT NOT NULL REFERENCES users(id),
  recorded_by  TEXT NOT NULL REFERENCES users(id),
  amount       INTEGER NOT NULL,
  cycle_number INTEGER NOT NULL,
  status       TEXT DEFAULT 'confirmed',
  notes        TEXT,
  payment_date DATE DEFAULT CURRENT_DATE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications_log (
  id           TEXT PRIMARY KEY,
  recipient_id TEXT,
  phone        TEXT NOT NULL,
  message      TEXT NOT NULL,
  type         TEXT NOT NULL,
  sent_at      TIMESTAMPTZ DEFAULT NOW(),
  is_mock      BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription JSONB NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_gm_group  ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_gm_user   ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_pay_group ON payments(group_id);
CREATE INDEX IF NOT EXISTS idx_pay_payer ON payments(payer_id);
CREATE INDEX IF NOT EXISTS idx_otp_phone ON otp_codes(phone);
`;

async function migrate() {
  console.log('🔄 Migration PostgreSQL en cours...');
  const client = await pool.connect();
  try {
    await client.query(schema);
    console.log('✅ Base de données prête.');
  } catch (err) {
    console.error('❌ Erreur de migration :', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
