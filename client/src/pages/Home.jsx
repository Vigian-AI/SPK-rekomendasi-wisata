import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import PlaceCard from '../components/PlaceCard';
import QuizFlow from '../components/QuizFlow';

export default function Home() {
  const [showQuiz, setShowQuiz] = useState(false);
  const [topPlaces, setTopPlaces] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getTopDestinations(), api.getDestinations()])
      .then(([topData, allData]) => {
        setTopPlaces(topData.data || []);
        setAllPlaces(allData.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handlePredict = async (payload) => {
    const result = await api.predict(payload.preferences, payload.userLongLat);
    localStorage.setItem('spkResult', JSON.stringify(result));
  };

  const categories = [...new Set(allPlaces.map((p) => p.category))].filter(Boolean);

  const navigateToPlace = (id) => {
    window.location.href = `/places/${id}`;
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Hero Banner */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay} />
        <div style={styles.heroContent}>
          <span style={styles.badge}>Sistem Rekomendasi Terbaik</span>
          <h1 style={styles.heroTitle}>Jelajahi Wisata<br />Kebumen</h1>
          <p style={styles.heroDesc}>
            Dapatkan rekomendasi destinasi wisata Kabupaten Kebumen yang dipersonalisasi berdasarkan preferensi dan lokasi Anda.
          </p>
          <div style={styles.heroActions}>
            <button style={styles.primaryBtn} onClick={() => {
              window.dispatchEvent(new Event('openQuiz'));
            }}>
              🔍 Mulai Rekomendasi
            </button>
            <button style={styles.secondaryBtn} onClick={() => { window.location.href = '/places'; }}>
              📋 Lihat Semua Destinasi
            </button>
          </div>
          <div style={styles.statsRow}>
            <div>
              <span style={styles.statNum}>{allPlaces.length}+</span>
              <span style={styles.statLabel}>Destinasi</span>
            </div>
            <div>
              <span style={styles.statNum}>{categories.length}</span>
              <span style={styles.statLabel}>Kategori</span>
            </div>
            <div>
              <span style={styles.statNum}>SPK</span>
              <span style={styles.statLabel}>Otomatis</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Search */}
      <section style={styles.section}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>🔎 Cari Destinasi</h2>
          <div style={styles.searchWrap}>
            <input
              type="text"
              placeholder="Ketik nama destinasi... (contoh: Pantai Menganti)"
              style={styles.searchInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  window.location.href = `/find?query=${encodeURIComponent(e.target.value.trim())}`;
                }
              }}
            />
            <button
              style={styles.searchBtn}
              onClick={(e) => {
                const input = e.target.previousElementSibling;
                if (input && input.value.trim()) {
                  window.location.href = `/find?query=${encodeURIComponent(input.value.trim())}`;
                }
              }}
            >
              Cari
            </button>
          </div>
        </div>
      </section>

      {/* SPK Button */}
      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.spkBanner}>
            <div>
              <h3 style={styles.spkTitle}>✨ Rekomendasi Personal dengan SPK</h3>
              <p style={styles.spkDesc}>
                Jawab 5 pertanyaan singkat dan dapatkan 3 rekomendasi destinasi terbaik yang disesuaikan dengan preferensi dan lokasi Anda.
              </p>
            </div>
            <button style={styles.spkBtn} onClick={() => setShowQuiz(true)}>
              Mulai Sekarang →
            </button>
          </div>
        </div>
      </section>

      {/* Top Destinations */}
      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>⭐ Destinasi Terpopuler</h2>
            {!loading && (
              <button style={styles.linkBtn} onClick={() => { window.location.href = '/places'; }}>
                Lihat Semua →
              </button>
            )}
          </div>
          {loading ? (
            <div style={styles.loading}>Memuat destinasi...</div>
          ) : (
            <div style={styles.grid}>
              {topPlaces.map((place) => (
                <PlaceCard key={place.id} place={place} onNavigate={navigateToPlace} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* All Destinations by Category */}
      {!loading && categories.map((cat) => {
        const catPlaces = allPlaces.filter((p) => p.category === cat);
        if (catPlaces.length === 0) return null;
        return (
          <section key={cat} style={styles.section}>
            <div style={styles.container}>
              <h2 style={styles.sectionTitle}>{catLabel(cat)}</h2>
              <div style={styles.grid}>
                {catPlaces.slice(0, 4).map((place) => (
                  <PlaceCard key={place.id} place={place} onNavigate={navigateToPlace} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {showQuiz && (
        <QuizFlow
          isOpen={showQuiz}
          onClose={() => setShowQuiz(false)}
          onSubmit={handlePredict}
        />
      )}
    </div>
  );
}

function catLabel(cat) {
  const labels = {
    alam: '🏔️ Wisata Alam',
    pantai: '🏖️ Wisata Pantai',
    budaya: '🏯 Wisata Budaya',
    religi: '🕌 Wisata Religi',
    kuliner: '🍜 Wisata Kuliner',
    sejarah: '📜 Wisata Sejarah',
    edukasi: '📚 Wisata Edukasi',
    keluarga: '👨‍👩‍👧 Wisata Keluarga',
  };
  return labels[cat] || cat;
}

const styles = {
  hero: {
    position: 'relative',
    minHeight: '500px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)',
    overflow: 'hidden',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.3) 100%)',
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
    padding: '40px 20px',
    maxWidth: '700px',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.3)',
    color: '#bbf7d0',
    padding: '5px 16px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    marginBottom: '16px',
  },
  heroTitle: {
    fontSize: 'clamp(28px, 6vw, 42px)',
    fontWeight: 800,
    color: '#ffffff',
    margin: '0 0 16px',
    lineHeight: 1.2,
  },
  heroDesc: {
    fontSize: '15px',
    color: '#a7f3d0',
    margin: '0 0 28px',
    lineHeight: 1.7,
  },
  heroActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: '32px',
  },
  primaryBtn: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(22,163,74,0.4)',
  },
  secondaryBtn: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: 'transparent',
    color: '#fff',
    border: '2px solid rgba(255,255,255,0.4)',
    borderRadius: '12px',
    cursor: 'pointer',
  },
  statsRow: {
    display: 'flex',
    gap: '40px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  statNum: {
    display: 'block',
    fontSize: '24px',
    fontWeight: 800,
    color: '#ffffff',
  },
  statLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#bbf7d0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  section: {
    padding: '40px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 16px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 20px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  linkBtn: {
    fontSize: '14px',
    color: '#16a34a',
    fontWeight: 600,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  searchWrap: {
    display: 'flex',
    gap: '10px',
    maxWidth: '500px',
  },
  searchInput: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '14px',
    border: '2px solid #d1d5db',
    borderRadius: '10px',
    outline: 'none',
  },
  searchBtn: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  spkBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '16px',
    padding: '24px',
    flexWrap: 'wrap',
  },
  spkTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#064e3b',
    margin: '0 0 6px',
  },
  spkDesc: {
    fontSize: '14px',
    color: '#374151',
    margin: 0,
    lineHeight: 1.6,
    maxWidth: '450px',
  },
  spkBtn: {
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  loading: {
    textAlign: 'center',
    color: '#6b7280',
    padding: '40px',
    fontSize: '15px',
  },
};
