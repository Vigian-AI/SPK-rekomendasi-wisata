import { useState, useEffect } from 'react';
import { FaSearch, FaListUl, FaStar } from 'react-icons/fa';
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
    const result = await api.predict(payload.preferences, payload.userLongLat, payload.categories);
    localStorage.setItem('spkResult', JSON.stringify(result));
  };

  const categories = [...new Set(allPlaces.map((p) => p.category))].filter(Boolean);

  const navigateToPlace = (id) => {
    window.location.href = `/places/${id}`;
  };

  return (
    <div style={{ paddingBottom: '80px', backgroundColor: '#f8fafc' }}>
      {/* Hero Banner */}
      <section style={styles.hero}>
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
              <FaSearch style={{ marginRight: '8px' }} />
              Mulai Rekomendasi
            </button>
            <button style={styles.secondaryBtn} onClick={() => { window.location.href = '/places'; }}>
              <FaListUl style={{ marginRight: '8px' }} />
              Lihat Semua Destinasi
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
          <h2 style={styles.sectionTitle}><FaSearch style={{ marginRight: '8px' }} /> Cari Destinasi</h2>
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
              <h3 style={styles.spkTitle}><FaStar style={{ marginRight: '8px' }} /> Rekomendasi Personal dengan SPK</h3>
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
            <h2 style={styles.sectionTitle}><FaStar style={{ marginRight: '8px', color: '#d97706' }} /> Destinasi Terpopuler</h2>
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

import { FaMountain, FaUmbrellaBeach, FaLandmark, FaMosque, FaUtensils, FaScroll, FaBook, FaUserFriends } from 'react-icons/fa';

function catLabel(cat) {
  const labels = {
    alam: <><FaMountain style={{ marginRight: '6px', color: '#059669' }} />Wisata Alam</>,
    pantai: <><FaUmbrellaBeach style={{ marginRight: '6px', color: '#059669' }} />Wisata Pantai</>,
    budaya: <><FaLandmark style={{ marginRight: '6px', color: '#059669' }} />Wisata Budaya</>,
    religi: <><FaMosque style={{ marginRight: '6px', color: '#059669' }} />Wisata Religi</>,
    kuliner: <><FaUtensils style={{ marginRight: '6px', color: '#059669' }} />Wisata Kuliner</>,
    sejarah: <><FaScroll style={{ marginRight: '6px', color: '#059669' }} />Wisata Sejarah</>,
    edukasi: <><FaBook style={{ marginRight: '6px', color: '#059669' }} />Wisata Edukasi</>,
    keluarga: <><FaUserFriends style={{ marginRight: '6px', color: '#059669' }} />Wisata Keluarga</>,
  };
  return labels[cat] || cat;
}

const styles = {
  hero: {
    backgroundColor: '#0f172a',
    padding: '60px 20px',
    borderBottom: '1px solid #1e293b',
  },
  heroContent: {
    maxWidth: '700px',
    margin: '0 auto',
    textAlign: 'center',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    color: '#059669',
    padding: '5px 16px',
    borderRadius: '2px',
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    marginBottom: '16px',
  },
  heroTitle: {
    fontSize: 'clamp(28px, 6vw, 42px)',
    fontWeight: 800,
    color: '#f8fafc',
    margin: '0 0 16px',
    lineHeight: 1.2,
  },
  heroDesc: {
    fontSize: '15px',
    color: '#94a3b8',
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
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
    display: 'inline-flex',
    alignItems: 'center',
  },
  secondaryBtn: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: 'transparent',
    color: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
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
    color: '#f8fafc',
  },
  statLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  section: {
    padding: '40px 0',
    borderBottom: '1px solid #e2e8f0',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 16px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 20px',
    display: 'flex',
    alignItems: 'center',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  linkBtn: {
    fontSize: '14px',
    color: '#059669',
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
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  searchBtn: {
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
  spkBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    padding: '24px',
    flexWrap: 'wrap',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  spkTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 6px',
    display: 'flex',
    alignItems: 'center',
  },
  spkDesc: {
    fontSize: '14px',
    color: '#475569',
    margin: 0,
    lineHeight: 1.6,
    maxWidth: '450px',
  },
  spkBtn: {
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  loading: {
    textAlign: 'center',
    color: '#64748b',
    padding: '40px',
    fontSize: '15px',
  },
};
