const pool = require('../config/db');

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

const normalize = (values, isMaximization) => {
  const max = Math.max(...values);
  const min = Math.min(...values);
  return values.map((value) => (isMaximization ? (max === 0 ? 0 : value / max) : (value === 0 ? 0 : min / value)));
};

const calculateSPK = async (payload) => {
  const { preferences, userLongLat } = payload;

  if (!preferences || !Array.isArray(preferences) || !userLongLat) {
    throw new Error('Invalid input: preferences and userLongLat are required');
  }

  const latLngMatch = userLongLat.match(/^-?\d+\.\d+,-?\d+\.\d+$/);
  if (!latLngMatch) {
    throw new Error('Invalid userLongLat format. Expected: lat,lng');
  }

  const [userLat, userLng] = userLongLat.split(',').map(parseFloat);

  const result = await pool.query('SELECT id, destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung FROM destinations');
  const destinations = result.rows;

  if (destinations.length === 0) {
    throw new Error('No destinations found');
  }

  const weights = {
    distance: 4,
    rating: 3,
    harga_tiket: 2,
    jumlah_pengunjung: 1,
  };

  const processedPreferences = preferences.map((pref) => ({
    type: pref.type,
    value: pref.value === 'true' ? 1 : 0,
  }));

  const distances = destinations.map((destination) => {
    const coords = destination.longlat.split(',').map(parseFloat);
    return haversineDistance(userLat, userLng, coords[0], coords[1]);
  });
  const normalizedDistances = normalize(distances, false);

  const ratings = destinations.map((d) => parseFloat(d.rating));
  const normalizedRatings = normalize(ratings, true);

  const prices = destinations.map((d) => parseFloat(d.harga_tiket));
  const normalizedPrices = normalize(prices, false);

  const visitors = destinations.map((d) => parseInt(d.jumlah_pengunjung, 10));
  const normalizedVisitors = normalize(visitors, true);

  const comparisons = destinations.map((destination, index) => {
    let score = 0;
    processedPreferences.forEach((pref) => {
      const weight = weights[pref.type] || 1;
      if (pref.type === 'distance') {
        score += pref.value * normalizedDistances[index] * weight;
      } else if (pref.type === 'rating') {
        score += pref.value * normalizedRatings[index] * weight;
      } else if (pref.type === 'harga_tiket') {
        score += pref.value * normalizedPrices[index] * weight;
      } else if (pref.type === 'jumlah_pengunjung') {
        score += pref.value * normalizedVisitors[index] * weight;
      }
    });
    return {
      ...destination,
      distance: parseFloat(distances[index].toFixed(2)),
      score: parseFloat(score.toFixed(4)),
    };
  });

  comparisons.sort((a, b) => b.score - a.score);
  const nomineeDestinations = comparisons.slice(0, 3);

  return {
    status: 'success',
    nomineeDestinations,
    totalEvaluated: comparisons.length,
  };
};

module.exports = { calculateSPK };
