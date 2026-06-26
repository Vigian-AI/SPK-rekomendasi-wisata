import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHourglassHalf, FaExclamationTriangle, FaBullseye, FaChartBar, FaSyncAlt, FaTrophy, FaRuler, FaStar, FaTicketAlt, FaUsers } from 'react-icons/fa';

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
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#64748b', backgroundColor: '#f8fafc' }}>
        <FaHourglassHalf style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }} />
        Memuat hasil rekomendasi...
      </div>
    );
  }

  if (!result || result.status !== 'success') {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#f8fafc' }}>
        <FaExclamationTriangle style={{ fontSize: '48px', marginBottom: '16px', display: 'block', color: '#94a3b8' }} />
        <h2 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>Belum ada hasil rekomendasi</h2>
        <p style={{ color: '#64748b', marginBottom: '20px' }}>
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
    <div style={{ paddingBottom: '80px', maxWidth: '900px', margin: '0 auto', backgroundColor: '#f8fafc' }}>
      <section style={styles.header}>
        <h1 style={styles.title}><FaBullseye style={{ marginRight: '8px' }} /> Hasil Rekomendasi</h1>
        <p style={styles.subtitle}>
          Berdasarkan preferensi Anda, berikut {nominees.length} destinasi wisata terbaik di Kebumen:
        </p>
      </section>

      {/* Top Recommendation */}
      {nominees.length > 0 && <TopCard place={nominees[0]} rank={1} onNavigate={(id) => navigate(`/places/${id}`)} />}

      {/* Comparison Table */}
      {nominees.length > 1 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}><FaChartBar style={{ marginRight: '8px' }} /> Perbandingan Rekomendasi</h2>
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
                      backgroundColor: i === 0 ? '#f1f5f9' : '#ffffff',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate(`/places/${nom.id}`)}
                  >
                    <td style={styles.td}>
                      <span style={{
                        ...styles.rankBadge,
                        backgroundColor: i === 0 ? '#0f172a' : i === 1 ? '#475569' : '#94a3b8',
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
                    <td style={styles.td}><FaStar style={{ marginRight: '4px', color: '#d97706' }} /> {parseFloat(nom.rating).toFixed(1)}</td>
                    <td style={styles.td}>
                      {nom.harga_tiket > 0 ? `Rp ${Number(nom.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
                    </td>
                    <td style={styles.td}>{Number(nom.jumlah_pengunjung).toLocaleString('id-ID')}</td>
                    <td style={{ ...styles.td, fontWeight: 700, color: '#059669' }}>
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
          <FaSyncAlt style={{ marginRight: '8px' }} /> Coba Rekomendasi Lagi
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
        <span style={styles.rankCrown}><FaTrophy /></span>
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
              <span style={styles.metaLabel}><FaRuler style={{ marginRight: '4px' }} /> Jarak</span>
              <span style={styles.metaVal}>{place.distance} km</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}><FaStar style={{ marginRight: '4px' }} /> Rating</span>
              <span style={styles.metaVal}>{parseFloat(place.rating).toFixed(1)}/5</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}><FaTicketAlt style={{ marginRight: '4px' }} /> Harga</span>
              <span style={styles.metaVal}>
                {place.harga_tiket > 0 ? `Rp ${Number(place.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
              </span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}><FaUsers style={{ marginRight: '4px' }} /> Pengunjung</span>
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
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    textAlign: 'center',
    padding: '40px 20px',
    borderBottom: '1px solid #1e293b',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: '14px',
    color: '#94a3b8',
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
    color: '#0f172a',
    margin: '0 0 16px',
    display: 'flex',
    alignItems: 'center',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '4px',
    border: '1px solid #e2e8f0',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#ffffff',
    fontSize: '13px',
  },
  th: {
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    color: '#475569',
    textTransform: 'uppercase',
  },
  td: {
    padding: '12px',
    borderBottom: '1px solid #f1f5f9',
    textAlign: 'center',
    verticalAlign: 'middle',
  },
  tr: {
    transition: 'background-color 0.15s',
  },
  rankBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: '4px',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '13px',
  },
  catPill: {
    display: 'inline-block',
    padding: '3px 10px',
    backgroundColor: '#f1f5f9',
    borderRadius: '2px',
    fontSize: '12px',
    fontWeight: 500,
    textTransform: 'capitalize',
    color: '#475569',
    border: '1px solid #e2e8f0',
  },
  retryBtn: {
    padding: '13px 28px',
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
  rankCrown: { fontSize: '24px', color: '#059669' },
  rankLabel: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#059669',
    backgroundColor: '#ecfdf5',
    padding: '4px 14px',
    borderRadius: '2px',
    letterSpacing: '1px',
    border: '1px solid #d1fae5',
  },
  topCard: {
    display: 'flex',
    gap: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    cursor: 'pointer',
    flexWrap: 'wrap',
    border: '1px solid #e2e8f0',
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
    color: '#0f172a',
    margin: 0,
  },
  topCategory: {
    display: 'inline-block',
    backgroundColor: '#f1f5f9',
    color: '#059669',
    padding: '3px 12px',
    borderRadius: '2px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize',
    width: 'fit-content',
    border: '1px solid #e2e8f0',
  },
  topDesc: {
    fontSize: '14px',
    color: '#64748b',
    margin: 0,
    lineHeight: 1.6,
  },
  topMeta: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '12px',
    marginTop: 'auto',
    paddingTop: '12px',
    borderTop: '1px solid #e2e8f0',
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  metaLabel: {
    fontSize: '11px',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center',
  },
  metaVal: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
};
