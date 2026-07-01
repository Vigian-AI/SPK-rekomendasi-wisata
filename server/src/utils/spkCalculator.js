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
  const { preferences, userLongLat, categories } = payload;

  if (!preferences || !Array.isArray(preferences) || !userLongLat) {
    throw new Error('Invalid input: preferences and userLongLat are required');
  }

  const latLngMatch = userLongLat.match(/^-?\d+\.\d+,-?\d+\.\d+$/);
  if (!latLngMatch) {
    throw new Error('Invalid userLongLat format. Expected: lat,lng');
  }

  const [userLat, userLng] = userLongLat.split(',').map(parseFloat);

  // Filter berdasarkan kategori yang dipilih user
  let query = 'SELECT id, destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung FROM destinations';
  let queryParams = [];

  if (categories && Array.isArray(categories) && categories.length > 0) {
    const placeholders = categories.map((_, i) => `$${i + 1}`).join(', ');
    query += ` WHERE LOWER(category) IN (${placeholders})`;
    queryParams = categories.map((c) => c.toLowerCase().trim());
  }

  const result = await pool.query(query, queryParams);
  const destinations = result.rows;

  if (destinations.length === 0) {
    throw new Error('Tidak ada destinasi ditemukan untuk kategori yang dipilih');
  }

  // Bobot tiap kriteria (total = 10)
  const weights = {
    distance: 3,       // jarak: bobot 3
    rating: 3,         // rating: bobot 3 (selalu aktif sebagai kualitas)
    harga_tiket: 2,    // harga tiket: bobot 2
    jumlah_pengunjung: 2, // jumlah pengunjung: bobot 2
  };

  // Konversi preferensi user: true = lebih suka nilai tinggi, false = lebih suka nilai rendah
  const prefMap = {};
  preferences.forEach((pref) => {
    prefMap[pref.type] = pref.value === 'true';
  });

  const distances = destinations.map((destination) => {
    const coords = destination.longlat.split(',').map(parseFloat);
    return haversineDistance(userLat, userLng, coords[0], coords[1]);
  });

  const maxDist = Math.max(...distances);
  const minDist = Math.min(...distances);
  // Jarak: skor tinggi = dekat (user pilih "Ya dekat" → true → gunakan skor dekat)
  //        skor tinggi = jauh  (user pilih "Tidak, jauh boleh" → false → gunakan skor jauh)
  const normalizedDistances = distances.map((d) => {
    if (maxDist === minDist) return 1;
    const closeScore = (maxDist - d) / (maxDist - minDist); // dekat = skor tinggi
    return prefMap.distance ? closeScore : (1 - closeScore); // jauh = skor tinggi jika false
  });

  const ratings = destinations.map((d) => parseFloat(d.rating));
  const maxRating = Math.max(...ratings);
  const minRating = Math.min(...ratings);
  // Rating selalu lebih tinggi = lebih baik
  const normalizedRatings = ratings.map((r) =>
    maxRating === minRating ? 1 : (r - minRating) / (maxRating - minRating)
  );

  const prices = destinations.map((d) => parseFloat(d.harga_tiket));
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  // Harga: true = lebih suka murah/gratis, false = harga bebas (tidak peduli harga)
  const normalizedPrices = prices.map((p) => {
    if (maxPrice === minPrice) return 1;
    const cheapScore = (maxPrice - p) / (maxPrice - minPrice); // murah = skor tinggi
    return prefMap.harga_tiket ? cheapScore : 0.5; // bebas = semua dapat skor netral
  });

  const visitors = destinations.map((d) => parseInt(d.jumlah_pengunjung, 10));
  const maxVisitors = Math.max(...visitors);
  const minVisitors = Math.min(...visitors);
  // Pengunjung: true = suka ramai, false = suka sepi
  const normalizedVisitors = visitors.map((v) => {
    if (maxVisitors === minVisitors) return 1;
    const busyScore = (v - minVisitors) / (maxVisitors - minVisitors); // ramai = skor tinggi
    return prefMap.jumlah_pengunjung ? busyScore : (1 - busyScore); // sepi = skor tinggi jika false
  });

  const comparisons = destinations.map((destination, index) => {
    const score =
      normalizedDistances[index] * weights.distance +
      normalizedRatings[index] * weights.rating +
      normalizedPrices[index] * weights.harga_tiket +
      normalizedVisitors[index] * weights.jumlah_pengunjung;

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
