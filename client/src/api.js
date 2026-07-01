const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const MOCK_DESTINATIONS = [
  { id: 1, destination_name: 'Pantai Menganti', description: 'Pantai eksotis dengan pasir putih dan ombak yang menenangkan.', longlat: '-7.7365,109.3505', image: '', category: 'pantai', rating: 4.5, harga_tiket: 10000, jumlah_pengunjung: 50000 },
  { id: 2, destination_name: 'Air Terjun Curug Sewu', description: 'Air terjun bertingkat yang memukau dengan ketinggian sekitar 100 meter.', longlat: '-7.7012,109.3034', image: '', category: 'alam', rating: 4.3, harga_tiket: 15000, jumlah_pengunjung: 30000 },
  { id: 3, destination_name: 'Goa Jatijajar', description: 'Gua kapur alami dengan stalaktit dan stalagmit yang indah.', longlat: '-7.6815,109.2301', image: '', category: 'alam', rating: 4.4, harga_tiket: 20000, jumlah_pengunjung: 25000 },
  { id: 4, destination_name: 'Pantai Karangduwur', description: 'Pantai tersembunyi dengan tebing kapur menjulang tinggi.', longlat: '-7.7543,109.2890', image: '', category: 'pantai', rating: 4.1, harga_tiket: 10000, jumlah_pengunjung: 40000 },
  { id: 5, destination_name: 'Bukit Terong Kebumen', description: 'Bukit dengan formasi batuan alam yang unik dan pemandangan perbukitan.', longlat: '-7.6834,109.2654', image: '', category: 'alam', rating: 4.2, harga_tiket: 5000, jumlah_pengunjung: 35000 },
  { id: 6, destination_name: 'Pantai Rajegwesi', description: 'Pantai dengan pasir putih dan batu alam eksotis.', longlat: '-7.7289,109.3156', image: '', category: 'pantai', rating: 4.3, harga_tiket: 10000, jumlah_pengunjung: 28000 },
  { id: 7, destination_name: 'Curug Kembar', description: 'Air terjun kembar yang mengalir di antara bebatuan granit.', longlat: '-7.6956,109.2845', image: '', category: 'alam', rating: 4.0, harga_tiket: 15000, jumlah_pengunjung: 20000 },
  { id: 8, destination_name: 'Keraton Kasepuhan Cirebon', description: 'Warisan budaya dengan arsitektur tradisional Jawa.', longlat: '-6.7315,108.5523', image: '', category: 'budaya', rating: 4.6, harga_tiket: 25000, jumlah_pengunjung: 60000 },
  { id: 9, destination_name: 'Pantai Srikandang', description: 'Pantai dengan ombak yang cocok untuk surfing.', longlat: '-7.7234,109.3389', image: '', category: 'pantai', rating: 4.2, harga_tiket: 10000, jumlah_pengunjung: 32000 },
  { id: 10, destination_name: 'Makam Sunan Kalijaga', description: 'Objek religi bersejarah yang banyak dikunjungi warga.', longlat: '-7.6890,109.2512', image: '', category: 'religi', rating: 4.7, harga_tiket: 0, jumlah_pengunjung: 80000 },
  { id: 11, destination_name: 'Taman Bunga Kemuning', description: 'Taman bunga beragam warna dengan suasana yang sejuk.', longlat: '-7.6543,109.2987', image: '', category: 'keluarga', rating: 4.1, harga_tiket: 5000, jumlah_pengunjung: 22000 },
  { id: 12, destination_name: 'Museum Geologi', description: 'Museum dengan koleksi fosil dan mineral untuk edukasi.', longlat: '-7.6012,109.2845', image: '', category: 'edukasi', rating: 4.3, harga_tiket: 10000, jumlah_pengunjung: 15000 },
  { id: 13, destination_name: 'Pantai Wajak', description: 'Pantai dengan pasir hitam vulkanik yang unik.', longlat: '-7.7456,109.3523', image: '', category: 'pantai', rating: 3.9, harga_tiket: 5000, jumlah_pengunjung: 12000 },
  { id: 14, destination_name: 'Wana Wisata Grape Village', description: 'Kebun anggur dengan wisata petik dan kuliner lokal.', longlat: '-7.6123,109.3123', image: '', category: 'kuliner', rating: 4.4, harga_tiket: 20000, jumlah_pengunjung: 18000 },
  { id: 15, destination_name: 'Bukit Sekar Langit', description: 'Bukit dengan hamparan bunga edelweis.', longlat: '-7.6767,109.2734', image: '', category: 'alam', rating: 4.5, harga_tiket: 23000, jumlah_pengunjung: 27000 },
  { id: 16, destination_name: 'Pantai Gebang Arum', description: 'Pantai dengan pasir putih yang luas dan pohon kelapa.', longlat: '-7.7389,109.3678', image: '', category: 'pantai', rating: 4.0, harga_tiket: 10000, jumlah_pengunjung: 15000 },
  { id: 17, destination_name: 'Terowongan Ambarawa', description: 'Terowongan kereta api bersejarah tempat favorit fotografi.', longlat: '-7.6456,109.2912', image: '', category: 'sejarah', rating: 4.2, harga_tiket: 15000, jumlah_pengunjung: 22000 },
  { id: 18, destination_name: 'Dadapan Ecopark', description: 'Taman ekologis dengan wahana outbound dan flying fox.', longlat: '-7.6678,109.3056', image: '', category: 'keluarga', rating: 4.3, harga_tiket: 18000, jumlah_pengunjung: 16000 },
  { id: 19, destination_name: 'Pantai Indah Srikandang', description: 'Pantai dengan pasir biru kehijauan untuk snorkeling.', longlat: '-7.7201,109.3412', image: '', category: 'pantai', rating: 4.3, harga_tiket: 8000, jumlah_pengunjung: 23000 },
  { id: 20, destination_name: 'Candi Cangkuang', description: 'Candi Hindu bersejarah dari abad ke-8.', longlat: '-7.6567,109.2834', image: '', category: 'sejarah', rating: 4.4, harga_tiket: 5000, jumlah_pengunjung: 19000 },
];

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  } catch (err) {
    if (err.message.includes('fetch') || err.message.includes('ECONNREFUSED') || err.message.includes('NetworkError')) {
      return mockRequest(endpoint, options);
    }
    throw err;
  }
}

function mockRequest(endpoint, options) {
  return new Promise((resolve, reject) => {
    if (endpoint === '/destinations') {
      return resolve({
        status: 'success',
        total_destination: MOCK_DESTINATIONS.length,
        data: MOCK_DESTINATIONS,
      });
    }
    if (endpoint.startsWith('/destination/') && !endpoint.includes('comment')) {
      const idMatch = endpoint.match(/\/destination\/detail\/(\d+)/);
      if (idMatch) {
        const id = parseInt(idMatch[1], 10);
        const place = MOCK_DESTINATIONS.find((d) => d.id === id);
        return resolve({ status: 'success', data: place || null });
      }
      if (endpoint === '/destination/top') {
        const sorted = [...MOCK_DESTINATIONS].sort((a, b) => b.jumlah_pengunjung - a.jumlah_pengunjung);
        return resolve({ status: 'success', data: sorted.slice(0, 3) });
      }
      const searchMatch = endpoint.match(/\/destination\/search\/(.+)/);
      if (searchMatch) {
        const searchName = decodeURIComponent(searchMatch[1]).toLowerCase();
        const results = MOCK_DESTINATIONS.filter((d) =>
          d.destination_name.toLowerCase().includes(searchName)
        );
        return resolve({ status: 'success', data: results });
      }
    }
    if (endpoint === '/predict' && options.method === 'POST') {
      try {
        const body = JSON.parse(options.body);
        const { preferences, userLongLat, categories } = body;
        const [userLat, userLng] = userLongLat.split(',').map(parseFloat);

        const weights = { distance: 3, rating: 3, harga_tiket: 2, jumlah_pengunjung: 2 };

        const R = 6371;
        const haversineDistance = (lat1, lon1, lat2, lon2) => {
          const dLat = ((lat2 - lat1) * Math.PI) / 180;
          const dLon = ((lon2 - lon1) * Math.PI) / 180;
          const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
          return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };

        // Filter berdasarkan kategori yang dipilih
        const filtered = (categories && categories.length > 0)
          ? MOCK_DESTINATIONS.filter((d) => categories.includes(d.category))
          : MOCK_DESTINATIONS;

        if (filtered.length === 0) {
          return resolve({ status: 'success', nomineeDestinations: [], totalEvaluated: 0 });
        }

        // Konversi preferensi user
        const prefMap = {};
        preferences.forEach((pref) => { prefMap[pref.type] = pref.value === 'true'; });

        const distances = filtered.map((d) => haversineDistance(userLat, userLng, ...d.longlat.split(',').map(parseFloat)));
        const maxD = Math.max(...distances); const minD = Math.min(...distances);
        const maxR = Math.max(...filtered.map((d) => parseFloat(d.rating)));
        const minR = Math.min(...filtered.map((d) => parseFloat(d.rating)));
        const maxP = Math.max(...filtered.map((d) => parseFloat(d.harga_tiket)));
        const minP = Math.min(...filtered.map((d) => parseFloat(d.harga_tiket)));
        const maxV = Math.max(...filtered.map((d) => parseInt(d.jumlah_pengunjung, 10)));
        const minV = Math.min(...filtered.map((d) => parseInt(d.jumlah_pengunjung, 10)));

        const comparisons = filtered.map((d, i) => {
          const dist = distances[i];

          // Jarak: dekat lebih baik jika true, jauh lebih baik jika false
          const closeScore = maxD === minD ? 1 : (maxD - dist) / (maxD - minD);
          const dScore = prefMap.distance ? closeScore : (1 - closeScore);

          // Rating: selalu tinggi = baik
          const rScore = maxR === minR ? 1 : (parseFloat(d.rating) - minR) / (maxR - minR);

          // Harga: murah lebih baik jika true, bebas = netral
          const cheapScore = maxP === minP ? 1 : (maxP - parseFloat(d.harga_tiket)) / (maxP - minP);
          const pScore = prefMap.harga_tiket ? cheapScore : 0.5;

          // Pengunjung: ramai lebih baik jika true, sepi lebih baik jika false
          const busyScore = maxV === minV ? 1 : (parseInt(d.jumlah_pengunjung, 10) - minV) / (maxV - minV);
          const vScore = prefMap.jumlah_pengunjung ? busyScore : (1 - busyScore);

          const score = dScore * weights.distance + rScore * weights.rating + pScore * weights.harga_tiket + vScore * weights.jumlah_pengunjung;

          return { ...d, distance: parseFloat(dist.toFixed(2)), score: parseFloat(score.toFixed(4)) };
        });

        comparisons.sort((a, b) => b.score - a.score);
        return resolve({ status: 'success', nomineeDestinations: comparisons.slice(0, 3), totalEvaluated: comparisons.length });
      } catch {
        return reject(new Error('Invalid predict request'));
      }
    }
    reject(new Error('No mock data for this endpoint'));
  });
}

export const api = {
  getDestinations: () => request('/destinations'),
  getDestination: (id) => request(`/destination/detail/${id}`),
  searchDestinations: (name) => request(`/destination/search/${encodeURIComponent(name)}`),
  getTopDestinations: () => request('/destination/top'),
  predict: (preferences, userLongLat, categories) =>
    request('/predict', {
      method: 'POST',
      body: JSON.stringify({ preferences, userLongLat, categories }),
    }),
  predictAlt: (rating, category, userLongLat) =>
    request('/predict2', {
      method: 'POST',
      body: JSON.stringify({ rating, category, userLongLat }),
    }),
};

export default api;
