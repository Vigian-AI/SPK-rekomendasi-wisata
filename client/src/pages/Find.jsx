import { useState, useEffect } from 'react';
import { FaSearch } from 'react-icons/fa';
import api from '../api';
import PlaceCard from '../components/PlaceCard';

export default function FindPage({ searchQuery }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchQuery || '');

  useEffect(() => {
    if (!query || !searchQuery) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api.searchDestinations(searchQuery)
      .then((data) => {
        setResults(data.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query, searchQuery]);

  const navigateToPlace = (id) => {
    window.location.href = `/places/${id}`;
  };

  return (
    <div style={{ paddingBottom: '80px', backgroundColor: '#f8fafc' }}>
      <section style={styles.header}>
        <h1 style={styles.title}><FaSearch style={{ marginRight: '8px' }} /> Hasil Pencarian</h1>
        <p style={styles.desc}>
          {query ? `Pencarian: "${query}"` : 'Masukkan kata kunci pencarian'}
        </p>
      </section>

      <section style={styles.searchWrap}>
        <div style={styles.container}>
          <div style={styles.searchBox}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari destinasi..."
              style={styles.input}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  window.location.href = `/find?query=${encodeURIComponent(e.target.value)}`;
                }
              }}
            />
            <button
              style={styles.btn}
              onClick={() => {
                const val = query.trim();
                if (val) window.location.href = `/find?query=${encodeURIComponent(val)}`;
              }}
            >
              Cari
            </button>
          </div>
        </div>
      </section>

      <section style={styles.list}>
        <div style={styles.container}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
              Mencari destinasi...
            </div>
          ) : results.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
              <FaSearch style={{ fontSize: '40px', marginBottom: '16px', display: 'block', color: '#94a3b8' }} />
              <h3 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '8px' }}>Destinasi tidak ditemukan</h3>
              <p>Coba kata kunci lain atau lihat semua destinasi.</p>
              <a href="/places" style={{ color: '#059669', marginTop: '8px', display: 'inline-block', fontWeight: 600 }}>
                Lihat semua destinasi →
              </a>
            </div>
          ) : (
            <div style={styles.grid}>
              {results.map((place) => (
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
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    textAlign: 'center',
    padding: '36px 20px',
    borderBottom: '1px solid #1e293b',
  },
  title: {
    fontSize: 'clamp(20px, 4vw, 26px)',
    fontWeight: 800,
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  desc: {
    fontSize: '14px',
    color: '#94a3b8',
    margin: 0,
  },
  searchWrap: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '16px 0',
  },
  container: { maxWidth: '900px', margin: '0 auto', padding: '0 16px' },
  searchBox: {
    display: 'flex',
    gap: '10px',
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '14px',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    outline: 'none',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
  },
  btn: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  list: { padding: '24px 0' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
};
