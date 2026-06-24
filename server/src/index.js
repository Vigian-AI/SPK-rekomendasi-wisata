require('dotenv').config();

const express = require('express');
const cors = require('cors');

const destinationRouter = require('./routes/destination');
const predictRouter = require('./routes/predict');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/destinations', destinationRouter);
app.use('/api/destination', destinationRouter);
app.use('/api', predictRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'SPK Rekomendasi Wisata Kebumen API' });
});

app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Endpoint not found' });
});

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ status: 'error', message: 'Internal server error' });
});

(async () => {
  try {
    const { Pool } = require('pg');
    const setupPool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: 'postgres',
    });

    const dbName = process.env.DB_NAME || 'spk_kebumen';
    const checkResult = await setupPool.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);

    if (checkResult.rows.length === 0) {
      console.log(`Creating database "${dbName}"...`);
      await setupPool.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database "${dbName}" created. Run seed.sql to populate.`);
    } else {
      const countResult = await setupPool.query(`SELECT COUNT(*) as cnt FROM ${dbName}.destinations`);
      console.log(`Database "${dbName}" exists. destinations count: ${countResult.rows[0]?.cnt ?? 'N/A'}`);
    }

    await setupPool.end();
  } catch (err) {
    console.error('DB setup note:', err.message);
    console.log('Run: psql -U postgres -d spk_kebumen -f server/src/config/seed.sql');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SPK API running on http://localhost:${PORT}`);
  });
})();
