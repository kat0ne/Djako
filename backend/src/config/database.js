const isPostgres = process.env.DATABASE_URL &&
  process.env.DATABASE_URL.startsWith('postgresql') &&
  !process.env.DATABASE_URL.includes('password@localhost');

if (isPostgres) {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
  pool.on('error', (err) => console.error('Erreur pool PostgreSQL :', err.message));
  module.exports = pool;
} else {
  // SQLite pour le dev local
  const BetterSqlite3 = require('better-sqlite3');
  const path = require('path');
  const { v4: uuidv4 } = require('uuid');

  const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../djako.db');
  const db = new BetterSqlite3(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.function('uuid_generate_v4', () => uuidv4());

  console.log('📦 Mode dev — SQLite :', dbPath);

  const pool = {
    async query(sql, params = []) { return runQuery(sql, params); },
    async connect() {
      return {
        async query(sql, params = []) { return runQuery(sql, params); },
        async release() {},
      };
    },
  };

  function runQuery(sql, params = []) {
    // Convertir $1,$2 → ? en développant les params pour les références répétées
    const usedIndices = [];
    let s = sql.replace(/\$(\d+)/g, (_, n) => { usedIndices.push(parseInt(n) - 1); return '?'; });
    params = usedIndices.map(i => params[i]);

    // NOW() n'existe pas en SQLite
    s = s.replace(/NOW\(\)/gi, "datetime('now')");

    const trimmed = s.trim().toUpperCase();
    if (trimmed === 'BEGIN')    { db.prepare('BEGIN').run();    return { rows: [] }; }
    if (trimmed === 'COMMIT')   { db.prepare('COMMIT').run();   return { rows: [] }; }
    if (trimmed === 'ROLLBACK') { db.prepare('ROLLBACK').run(); return { rows: [] }; }

    // Convertir ON CONFLICT ... DO UPDATE (non supporté tel quel dans SQLite < 3.24)
    s = s.replace(/ON CONFLICT \((\w+)\) DO UPDATE SET (.+)/i, 'OR REPLACE INTO $1');

    // Normaliser TIMESTAMPTZ → TEXT, JSONB → TEXT (ignoré par SQLite)
    const isSelect = /^\s*SELECT/i.test(s);
    const isInsert = /^\s*INSERT/i.test(s);
    const isUpdate = /^\s*UPDATE/i.test(s);
    const hasReturning = /RETURNING\s+\*/i.test(s);
    if (hasReturning) s = s.replace(/\s*RETURNING\s+\*/i, '');

    if (isSelect) {
      const rows = db.prepare(s).all(...params);
      return { rows };
    }

    const result = db.prepare(s).run(...params);

    if (hasReturning) {
      const tableMatch = sql.match(/(?:INSERT\s+INTO|UPDATE)\s+(\w+)/i);
      const tableName = tableMatch?.[1];
      if (tableName) {
        if (isInsert) {
          const row = db.prepare(`SELECT * FROM ${tableName} WHERE rowid = ?`).get(result.lastInsertRowid);
          return { rows: row ? [row] : [] };
        }
        if (isUpdate) {
          const whereIdMatch = sql.match(/WHERE\s+(?:\w+\.)?id\s*=\s*\$(\d+)/i);
          if (whereIdMatch) {
            const idx = parseInt(whereIdMatch[1]) - 1;
            const row = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(params[idx]);
            return { rows: row ? [row] : [] };
          }
        }
      }
    }

    return { rows: [], rowCount: result.changes };
  }

  module.exports = pool;
}
