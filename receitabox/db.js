// db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_FILE = path.join(__dirname, 'receitaBox.db');
const MIGRATION_FILE = path.join(__dirname, 'migrations.sql');

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Erro ao abrir DB:', err.message);
    process.exit(1);
  }
  console.log('📦 Conectado ao SQLite:', DB_FILE);
  applyMigrations();
});

function applyMigrations() {
  if (!fs.existsSync(MIGRATION_FILE)) {
    console.warn('Nenhum migrations.sql encontrado.');
    return;
  }
  const sql = fs.readFileSync(MIGRATION_FILE, 'utf8');
  db.exec(sql, (err) => {
    if (err) console.error('Erro ao aplicar migrations:', err.message);
    else console.log('✅ Migrations aplicadas.');
  });
}

module.exports = db;
