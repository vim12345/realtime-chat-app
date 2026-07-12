const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || './data/chat.db';
const resolvedPath = path.resolve(process.cwd(), DB_PATH);

// Ensure the directory for the db file exists
const dir = path.dirname(resolvedPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(resolvedPath);
db.pragma('journal_mode = WAL');

// Schema: messages + users (for last-seen / online tracking persistence)
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent'
  );

  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    last_seen TEXT
  );
`);

/**
 * Insert a new message and return the stored row.
 */
function insertMessage({ id, username, text, createdAt, status }) {
  const stmt = db.prepare(
    `INSERT INTO messages (id, username, text, created_at, status)
     VALUES (@id, @username, @text, @createdAt, @status)`
  );
  stmt.run({ id, username, text, createdAt, status });
  return { id, username, text, createdAt, status };
}

/**
 * Fetch chat history, oldest first, with simple pagination support.
 */
function getMessages({ limit = 50, before = null } = {}) {
  let rows;
  if (before) {
    rows = db
      .prepare(
        `SELECT * FROM messages WHERE created_at < ? ORDER BY created_at DESC LIMIT ?`
      )
      .all(before, limit);
  } else {
    rows = db
      .prepare(`SELECT * FROM messages ORDER BY created_at DESC LIMIT ?`)
      .all(limit);
  }
  // return oldest -> newest for easy rendering
  return rows.reverse().map((r) => ({
    id: r.id,
    username: r.username,
    text: r.text,
    createdAt: r.created_at,
    status: r.status,
  }));
}

function updateMessageStatus(id, status) {
  db.prepare(`UPDATE messages SET status = ? WHERE id = ?`).run(status, id);
}

function upsertUserLastSeen(username, lastSeen) {
  db.prepare(
    `INSERT INTO users (username, last_seen) VALUES (?, ?)
     ON CONFLICT(username) DO UPDATE SET last_seen = excluded.last_seen`
  ).run(username, lastSeen);
}

function getLastSeen(username) {
  const row = db.prepare(`SELECT last_seen FROM users WHERE username = ?`).get(username);
  return row ? row.last_seen : null;
}

module.exports = {
  db,
  insertMessage,
  getMessages,
  updateMessageStatus,
  upsertUserLastSeen,
  getLastSeen,
};
