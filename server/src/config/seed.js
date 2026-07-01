const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runSeed() {
  try {
    console.log('Membaca file seed.sql...');
    const sqlPath = path.join(__dirname, 'seed.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Menjalankan seed database...');
    await pool.query(sql);
    console.log('Database berhasil di-seed! ✅');
  } catch (error) {
    console.error('Gagal menjalankan seed:', error);
  } finally {
    pool.end();
  }
}

runSeed();
