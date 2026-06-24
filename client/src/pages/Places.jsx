import { useState, useEffect } from 'react';
import api from '../api';
import PlaceCard from '../components/PlaceCard';

export default function Places() {
  const [places, setPlaces] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    api.getDestinations()
      .then((data) => {
        const list = data.data || [];
        setPlaces(list);
        setFiltered(list);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = places;
    if (search) {
      result = result.filter((p) =>
        p.destination_name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
      );
    }
    if (activeCategory !== 'all') {
      result = result.filter((p) => p.category === activeCategory);
    }
    setFiltered(result);
  }, [search, activeCategory, places]);

  const categories = ['all', ...new Set(places.map((p) => p.category).filter(Boolean))];

  const navigateToPlace = (id) => {
    window.location.href = `/places/${id}`;
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      <section style={styles.header}>
        <h1 style={styles.title}>Destinasi Wisata Kebumen</h1>
        <p style={styles.desc}>Jelajahi seluruh destinasi wisata terbaik di Kabupaten Kebumen</p>
      </section>

      <section style={styles.filters}>
        <div style={styles.container}>
          <input
            type="text"
            placeholder="🔍 Cari destinasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.input}
          />
          <div style={styles.catRow}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  ...styles.catBtn,
                  backgroundColor: activeCategory === cat ? '#16a34a' : '#f3f4f6',
                  color: activeCategory === cat ? '#fff' : '#374151',
                  border: `1px solid ${activeCategory === cat ? '#16a34a' : '#d1d5db'}`,
                }}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>
          <p style={styles.count}>Menampilkan {filtered.length} dari {places.length} destinasi</p>
        </div>
      </section>

      <section style={styles.list}>
        <div style={styles.container}>
          {loading ? (
            <div style={styles.loading}>Memuat destinasi...</div>
          ) : filtered.length === 0 ? (
            <div style={styles.empty}>
              <span style={styles.emptyIcon}>🗺️</span>
              <h3>Destinasi tidak ditemukan</h3>
              <p>Coba kata kunci atau kategori lain</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {filtered.map((place) => (
                <PlaceCard key={place.id} place={place} onNavigate={navigateToPlace} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const styles = {
  header: {
    background: 'linear-gradient(135deg, #064e3b, #047857)',
    color: '#fff',
    textAlign: 'center',
    padding: '48px 20px',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 8px',
  },
  desc: {
    fontSize: '14px',
    color: '#bbf7d0',
    margin: 0,
  },
  filters: {
    backgroundColor: '#fff',
    borderBottom: '1px solid #e5e7eb',
    padding: '16px 0',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '0 16px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    border: '2px solid #d1d5db',
    borderRadius: '10px',
    marginBottom: '12px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  catRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '8px',
  },
  catBtn: {
    padding: '6px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    border: '1px solid #d1d5db',
    transition: 'all 0.15s',
    textTransform: 'capitalize',
  },
  count: {
    fontSize: '13px',
    color: '#6b7280',
    margin: '8px 0 0',
  },
  list: {
    padding: '24px 0',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  loading: {
    textAlign: 'center',
    color: '#6b7280',
    padding: '60px',
    fontSize: '15px',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#6b7280',
  },
  emptyIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '12px',
  },
};
