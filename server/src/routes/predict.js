const express = require('express');
const pool = require('../config/db');
const { calculateSPK } = require('../utils/spkCalculator');

const router = express.Router();

router.post('/predict', async (req, res) => {
  try {
    const { preferences, userLongLat, categories } = req.body;

    if (!preferences || !Array.isArray(preferences)) {
      return res.status(400).json({ status: 'error', message: 'Invalid input: preferences array required' });
    }
    if (!userLongLat || typeof userLongLat !== 'string') {
      return res.status(400).json({ status: 'error', message: 'Invalid input: userLongLat string required' });
    }

    const result = await calculateSPK({ preferences, userLongLat, categories });
    res.json(result);
  } catch (error) {
    console.error('Error in predict:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/predict2', async (req, res) => {
  try {
    const { rating, category, userLongLat } = req.body;

    if (isNaN(parseFloat(rating)) || !category || !userLongLat) {
      return res.status(400).json({ status: 'error', message: 'Invalid input data' });
    }

    const latLngMatch = userLongLat.match(/^-?\d+\.\d+,-?\d+\.\d+$/);
    if (!latLngMatch) {
      return res.status(400).json({ status: 'error', message: 'Invalid userLongLat format' });
    }

    const [userLat, userLng] = userLongLat.split(',').map(parseFloat);
    const catNorm = category.toLowerCase().trim();

    const result = await pool.query('SELECT * FROM destinations WHERE LOWER(category) = $1', [catNorm]);
    const filtered = result.rows;

    if (filtered.length === 0) {
      return res.status(404).json({ status: 'error', message: `No destinations found for category: ${category}` });
    }

    const inputRating = parseFloat(rating);

    const haversineDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    const weights = [
      { name: 'Jarak', weight: 0.4, priority: 2 },
      { name: 'Rating', weight: 0.3, priority: 3 },
      { name: 'Harga Tiket', weight: 0.2, priority: 4 },
      { name: 'Jumlah Pengunjung', weight: 0.1, priority: 5 },
    ];

    const distances = filtered.map((d) => {
      const coords = d.longlat.split(',').map(parseFloat);
      return haversineDistance(userLat, userLng, coords[0], coords[1]);
    });
    const maxDist = Math.max(...distances);
    const minDist = Math.min(...distances);

    const prices = filtered.map((d) => parseFloat(d.harga_tiket));
    const maxPrice = Math.max(...prices);
    const minPrice = Math.min(...prices);

    const ratings = filtered.map((d) => parseFloat(d.rating));
    const maxRating = Math.max(...ratings);
    const minRating = Math.min(...ratings);

    const visitors = filtered.map((d) => parseInt(d.jumlah_pengunjung, 10));
    const maxVisitors = Math.max(...visitors);
    const minVisitors = Math.min(...visitors);

    const comparisons = filtered.map((destination, i) => {
      const dist = distances[i];
      const price = parseFloat(destination.harga_tiket);
      const ratingVal = parseFloat(destination.rating);
      const visitorCount = parseInt(destination.jumlah_pengunjung, 10);

      const distScore = maxDist === minDist ? 0 : (maxDist - dist) / (maxDist - minDist);
      const priceScore = maxPrice === minPrice ? 0 : (maxPrice - price) / (maxPrice - minPrice);
      const ratingScore = maxRating === minRating ? 0 : (ratingVal - minRating) / (maxRating - minRating);
      const visitorScore = maxVisitors === minVisitors ? 0 : (visitorCount - minVisitors) / (maxVisitors - minVisitors);

      const score =
        weights[0].weight * distScore +
        weights[1].weight * ratingScore +
        weights[2].weight * priceScore +
        weights[3].weight * visitorScore;

      return {
        ...destination,
        distance: parseFloat(dist.toFixed(2)),
        score: parseFloat(score.toFixed(4)),
      };
    });

    comparisons.sort((a, b) => b.score - a.score);
    const nomineeDestinations = comparisons.slice(0, 3);
    const topDestination = nomineeDestinations[0];

    res.json({
      status: 'success',
      nomineeDestinations,
      weights: weights.map((w) => ({ name: w.name, weight: w.weight, percentage: Math.round(w.weight * 100) })),
      topDestination,
    });
  } catch (error) {
    console.error('Error in predict2:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
