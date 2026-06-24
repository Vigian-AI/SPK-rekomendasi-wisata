import { useState, useEffect } from 'react';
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
    fetch(`http://localhost:3001/api/destination/${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data) => {
        setResults(data.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [searchQuery]);

  const navigateToPlace = (id) => {
    window.location.href = `/places/${id}`;
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      <section style={styles.header}>
        <h1 style={styles.title}>🔎 Hasil Pencarian</h1>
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
            <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
              Mencari destinasi...
            </div>
          ) : results.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
              <span style={{ fontSize: '40px' }}>🔍</span>
              <h3>Destinasi tidak ditemukan</h3>
              <p>Coba kata kunci lain atau lihat semua destinasi.</p>
              <a href="/places" style={{ color: '#16a34a', marginTop: '8px', display: 'inline-block' }}>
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
    background: 'linear-gradient(135deg, #064e3b, #047857)',
    color: '#fff',
    textAlign: 'center',
    padding: '36px 20px',
  },
  title: {
    fontSize: 'clamp(20px, 4vw, 26px)',
    fontWeight: 800,
    margin: '0 0 8px',
  },
  desc: {
    fontSize: '14px',
    color: '#bbf7d0',
    margin: 0,
  },
  searchWrap: {
    backgroundColor: '#fff',
    borderBottom: '1px solid #e5e7eb',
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
    border: '2px solid #d1d5db',
    borderRadius: '10px',
    outline: 'none',
  },
  btn: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  list: { padding: '24px 0' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
};
