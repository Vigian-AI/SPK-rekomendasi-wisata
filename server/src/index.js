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
    const pool = require('./config/db');
    const result = await pool.query('SELECT COUNT(*) as cnt FROM destinations');
    console.log(`Database connected. Destinations count: ${result.rows[0].cnt}`);
  } catch (err) {
    console.error('Database connection failed:', err.message);
    console.log('Pastikan database sudah dibuat. Jalankan: psql -U postgres -d spk_kebumen -f server/src/config/seed.sql');
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SPK API running on http://localhost:${PORT}`);
  });
})();
