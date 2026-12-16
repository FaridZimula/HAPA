const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'data', 'hapa.db');

let db = null;

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function saveDb() {
  if (!db) return;
  ensureDir();
  const data = db.export();
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, Buffer.from(data));
  fs.renameSync(tempPath, DB_PATH);
}

function safeAddColumn(table, columnDef) {
  try {
    db.run(`ALTER TABLE ${table} ADD COLUMN ${columnDef};`);
  } catch {
    // Column already exists
  }
}

async function initDb() {
  if (db) return db;
  ensureDir();

  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      phone TEXT DEFAULT '',
      region TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      emailVerified INTEGER NOT NULL DEFAULT 0,
      verificationCode TEXT DEFAULT '',
      verificationExpires TEXT DEFAULT '',
      resetCode TEXT DEFAULT '',
      resetExpires TEXT DEFAULT '',
      googleId TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      originalPrice REAL,
      image TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL CHECK(category IN ('Electronics', 'Fashion', 'Computing')),
      stock INTEGER NOT NULL DEFAULT 10,
      isFeatured INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderNumber TEXT UNIQUE NOT NULL,
      customerName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      region TEXT NOT NULL,
      deliveryMethod TEXT NOT NULL,
      deliverySummary TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      paymentStatus TEXT NOT NULL DEFAULT 'unpaid',
      momoPhone TEXT DEFAULT '',
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      deliveryFee REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      read INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );
  `);

  // Safe migrations for existing hapa.db files
  safeAddColumn('users', "phone TEXT DEFAULT ''");
  safeAddColumn('users', "region TEXT DEFAULT ''");
  safeAddColumn('users', 'emailVerified INTEGER NOT NULL DEFAULT 0');
  safeAddColumn('users', "verificationCode TEXT DEFAULT ''");
  safeAddColumn('users', "verificationExpires TEXT DEFAULT ''");
  safeAddColumn('users', "resetCode TEXT DEFAULT ''");
  safeAddColumn('users', "resetExpires TEXT DEFAULT ''");
  safeAddColumn('users', "googleId TEXT DEFAULT ''");
  safeAddColumn('users', "avatar TEXT DEFAULT ''");
  safeAddColumn('orders', "paymentStatus TEXT NOT NULL DEFAULT 'unpaid'");
  safeAddColumn('orders', "paymentReference TEXT DEFAULT ''");

  // Enforce that only the designated Google admin account can hold admin role
  const adminEmail = (process.env.ADMIN_EMAIL || 'faridzimula602@gmail.com').toLowerCase();
  const demoteStmt = db.prepare("UPDATE users SET role = 'user' WHERE lower(email) != ? OR googleId = ''");
  demoteStmt.run([adminEmail]);
  demoteStmt.free();

  saveDb();
  console.log(`SQLite database ready at ${DB_PATH}`);
  return db;
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function runSql(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  const idRow = queryOne('SELECT last_insert_rowid() AS id');
  saveDb();
  return { lastInsertId: idRow ? idRow.id : null };
}

module.exports = {
  DB_PATH,
  initDb,
  queryAll,
  queryOne,
  runSql,
};
