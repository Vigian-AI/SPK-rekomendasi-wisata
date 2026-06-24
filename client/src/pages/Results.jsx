import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Results() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('spkResult');
    if (stored) {
      try {
        setResult(JSON.parse(stored));
      } catch {
        setResult(null);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#6b7280' }}>
        ⏳ Memuat hasil rekomendasi...
      </div>
    );
  }

  if (!result || result.status !== 'success') {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <span style={{ fontSize: '48px' }}>⚠️</span>
        <h2>Belum ada hasil rekomendasi</h2>
        <p style={{ color: '#6b7280', marginBottom: '20px' }}>
          Silakan jalankan rekomendasi terlebih dahulu.
        </p>
        <button
          style={styles.retryBtn}
          onClick={() => navigate('/quiz')}
        >
          Mulai Rekomendasi
        </button>
      </div>
    );
  }

  const nominees = result.nomineeDestinations || [];

  return (
    <div style={{ paddingBottom: '80px', maxWidth: '900px', margin: '0 auto' }}>
      <section style={styles.header}>
        <h1 style={styles.title}>🎯 Hasil Rekomendasi</h1>
        <p style={styles.subtitle}>
          Berdasarkan preferensi Anda, berikut {nominees.length} destinasi wisata terbaik di Kebumen:
        </p>
      </section>

      {/* Top Recommendation */}
      {nominees.length > 0 && <TopCard place={nominees[0]} rank={1} onNavigate={(id) => navigate(`/places/${id}`)} />}

      {/* Comparison Table */}
      {nominees.length > 1 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>📊 Perbandingan Rekomendasi</h2>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={{ ...styles.th, textAlign: 'left' }}>Destinasi</th>
                  <th style={styles.th}>Kategori</th>
                  <th style={styles.th}>Jarak</th>
                  <th style={styles.th}>Rating</th>
                  <th style={styles.th}>Harga</th>
                  <th style={styles.th}>Pengunjung</th>
                  <th style={styles.th}>Skor</th>
                </tr>
              </thead>
              <tbody>
                {nominees.map((nom, i) => (
                  <tr
                    key={nom.id}
                    style={{
                      ...styles.tr,
                      backgroundColor: i === 0 ? '#f0fdf4' : i % 2 === 0 ? '#fff' : '#f9fafb',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate(`/places/${nom.id}`)}
                  >
                    <td style={styles.td}>
                      <span style={{
                        ...styles.rankBadge,
                        backgroundColor: i === 0 ? '#16a34a' : i === 1 ? '#f59e0b' : '#9ca3af',
                      }}>
                        {i + 1}
                      </span>
                    </td>
                    <td style={{ ...styles.td, fontWeight: 600, textAlign: 'left' }}>
                      {nom.destination_name}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.catPill}>{nom.category}</span>
                    </td>
                    <td style={styles.td}>{nom.distance} km</td>
                    <td style={styles.td}>⭐ {parseFloat(nom.rating).toFixed(1)}</td>
                    <td style={styles.td}>
                      {nom.harga_tiket > 0 ? `Rp ${Number(nom.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
                    </td>
                    <td style={styles.td}>{Number(nom.jumlah_pengunjung).toLocaleString('id-ID')}</td>
                    <td style={{ ...styles.td, fontWeight: 700, color: '#16a34a' }}>
                      {(nom.score * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div style={{ textAlign: 'center', padding: '20px' }}>
        <button style={styles.retryBtn} onClick={() => navigate('/quiz')}>
          🔄 Coba Rekomendasi Lagi
        </button>
      </div>
    </div>
  );
}

function TopCard({ place, rank, onNavigate }) {
  const [imgError, setImgError] = useState(false);
  const imgSrc = imgError || !place.image ? '/placeholder-destination.jpg' : place.image;

  return (
    <section style={styles.topSection}>
      <div style={styles.topBanner}>
        <span style={styles.rankCrown}>🏆</span>
        <span style={styles.rankLabel}>REKOMENDASI UTAMA</span>
      </div>
      <div style={styles.topCard} onClick={onNavigate}>
        <div style={styles.topImageWrap}>
          <img src={imgSrc} alt={place.destination_name} style={styles.topImage} onError={() => setImgError(true)} />
          <div style={styles.topBadge}>
            <span>#{rank} Terbaik</span>
            <span>Skor {(place.score * 100).toFixed(1)}%</span>
          </div>
        </div>
        <div style={styles.topBody}>
          <h2 style={styles.topTitle}>{place.destination_name}</h2>
          <span style={styles.topCategory}>{place.category}</span>
          <p style={styles.topDesc}>{place.description}</p>
          <div style={styles.topMeta}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>📏 Jarak</span>
              <span style={styles.metaVal}>{place.distance} km</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>⭐ Rating</span>
              <span style={styles.metaVal}>{parseFloat(place.rating).toFixed(1)}/5</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>🎟️ Harga</span>
              <span style={styles.metaVal}>
                {place.harga_tiket > 0 ? `Rp ${Number(place.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
              </span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>👥 Pengunjung</span>
              <span style={styles.metaVal}>{Number(place.jumlah_pengunjung).toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  header: {
    background: 'linear-gradient(135deg, #064e3b, #047857)',
    color: '#fff',
    textAlign: 'center',
    padding: '40px 20px',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#bbf7d0',
    margin: 0,
  },
  section: {
    padding: '32px 16px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 16px',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#fff',
    fontSize: '13px',
  },
  th: {
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px',
    borderBottom: '1px solid #f3f4f6',
    textAlign: 'center',
    verticalAlign: 'middle',
  },
  tr: {
    transition: 'background-color 0.1s',
  },
  rankBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    color: '#fff',
    fontWeight: 700,
    fontSize: '13px',
  },
  catPill: {
    display: 'inline-block',
    padding: '3px 10px',
    backgroundColor: '#f3f4f6',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 500,
    textTransform: 'capitalize',
  },
  retryBtn: {
    padding: '13px 28px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  topSection: {
    maxWidth: '1100px',
    margin: '24px auto',
    padding: '0 16px',
  },
  topBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  rankCrown: { fontSize: '28px' },
  rankLabel: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#15803d',
    backgroundColor: '#dcfce7',
    padding: '4px 14px',
    borderRadius: '20px',
    letterSpacing: '1px',
  },
  topCard: {
    display: 'flex',
    gap: '24px',
    backgroundColor: '#fff',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(22,163,74,0.12)',
    cursor: 'pointer',
    flexWrap: 'wrap',
  },
  topImageWrap: {
    position: 'relative',
    width: '300px',
    minHeight: '220px',
    flexShrink: 0,
  },
  topImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  topBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    textAlign: 'right',
  },
  topBody: {
    flex: 1,
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  topTitle: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#1f2937',
    margin: 0,
  },
  topCategory: {
    display: 'inline-block',
    backgroundColor: '#dcfce7',
    color: '#16a34a',
    padding: '3px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize',
    width: 'fit-content',
  },
  topDesc: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
    lineHeight: 1.6,
  },
  topMeta: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '12px',
    marginTop: 'auto',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  metaLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  metaVal: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1f2937',
  },
};
