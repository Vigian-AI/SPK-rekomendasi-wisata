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
    <div style={{ paddingBottom: '80px', backgroundColor: '#f8fafc' }}>
      <section style={styles.header}>
        <h1 style={styles.title}>Destinasi Wisata Kebumen</h1>
        <p style={styles.desc}>Jelajahi seluruh destinasi wisata terbaik di Kabupaten Kebumen</p>
      </section>

      <section style={styles.filters}>
        <div style={styles.container}>
          <input
            type="text"
            placeholder="Cari destinasi..."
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
                  backgroundColor: activeCategory === cat ? '#0f172a' : '#ffffff',
                  color: activeCategory === cat ? '#ffffff' : '#0f172a',
                  border: `1px solid ${activeCategory === cat ? '#0f172a' : '#e2e8f0'}`,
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
              <FaMap style={{ fontSize: '48px', marginBottom: '12px', display: 'block', color: '#94a3b8' }} />
              <h3 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '8px' }}>Destinasi tidak ditemukan</h3>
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

import { FaMap } from 'react-icons/fa';

const styles = {
  header: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    textAlign: 'center',
    padding: '48px 20px',
    borderBottom: '1px solid #1e293b',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 8px',
  },
  desc: {
    fontSize: '14px',
    color: '#94a3b8',
    margin: 0,
  },
  filters: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '16px 0',
    position: 'sticky',
    top: 0,
    zIndex: 10,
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
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    marginBottom: '12px',
    outline: 'none',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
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
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    border: '1px solid #e2e8f0',
    transition: 'all 0.15s',
    textTransform: 'capitalize',
  },
  count: {
    fontSize: '13px',
    color: '#64748b',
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
    color: '#64748b',
    padding: '60px',
    fontSize: '15px',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#64748b',
  },
};
