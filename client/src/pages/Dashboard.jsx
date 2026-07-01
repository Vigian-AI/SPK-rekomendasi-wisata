import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const storedUser = localStorage.getItem('spkUser');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [destRes, bookRes, histRes] = await Promise.all([
        fetch('http://localhost:3001/api/destinations'),
        fetch('http://localhost:3001/api/bookmarks'),
        fetch('http://localhost:3001/api/history')
      ]);
      
      const destData = await destRes.json();
      const bookData = await bookRes.json();
      const histData = await histRes.json();

      if (destData.status === 'success') setDestinations(destData.data);
      if (bookData.status === 'success') setBookmarks(bookData.data);
      if (histData.status === 'success') setHistory(histData.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('spkUser');
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Memuat dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Dashboard</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <span style={styles.statNum}>{destinations.length}</span>
          <span style={styles.statLabel}>Destinasi</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statNum}>{bookmarks.length}</span>
          <span style={styles.statLabel}>Bookmark</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statNum}>{history.length}</span>
          <span style={styles.statLabel}>Riwayat</span>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.tabs}>
          {['overview', 'bookmarks', 'history'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                ...styles.tabBtn,
                backgroundColor: activeTab === tab ? '#16a34a' : '#f3f4f6',
                color: activeTab === tab ? '#fff' : '#374151',
              }}
            >
              {tab === 'overview' ? '-ringkasan' : tab === 'bookmarks' ? 'Bookmark' : 'Riwayat Pencarian'}
            </button>
          ))}
        </div>

        <div style={styles.tabContent}>
          {activeTab === 'overview' && (
            <div style={styles.overview}>
              <h3 style={styles.sectionTitle}>Destinasi Populer</h3>
              <div style={styles.grid}>
                {destinations.slice(0, 4).map(dest => (
                  <div key={dest.id} style={styles.destItem}>
                    <img 
                      src={dest.image} 
                      alt={dest.destination_name}
                      style={styles.destImg}
                      onError={(e) => e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="%23e5e7eb"><text x="50%" y="50%" dy=".3em" text-anchor="middle">🖼️</text></svg>'}
                    />
                    <div>
                      <h4 style={styles.destName}>{dest.destination_name}</h4>
                      <p style={styles.destMeta}>⭐ {parseFloat(dest.rating).toFixed(1)} | 👥 {Number(dest.jumlah_pengunjung).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'bookmarks' && (
            <div style={styles.bookmarks}>
              {bookmarks.length === 0 ? (
                <p style={styles.emptyText}>Belum ada destinasi yang dibookmark</p>
              ) : (
                <div style={styles.grid}>
                  {bookmarks.map(dest => (
                    <div key={dest.id} style={styles.destItem}>
                      <img 
                        src={dest.image} 
                        alt={dest.destination_name}
                        style={styles.destImg}
                        onError={(e) => e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="%23e5e7eb"><text x="50%" y="50%" dy=".3em" text-anchor="middle">🖼️</text></svg>'}
                      />
                      <div>
                        <h4 style={styles.destName}>{dest.destination_name}</h4>
                        <p style={styles.destMeta}>{dest.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div style={styles.history}>
              {history.length === 0 ? (
                <p style={styles.emptyText}>Belum ada riwayat pencarian</p>
              ) : (
                <div style={styles.historyList}>
                  {history.map(item => (
                    <div key={item.id} style={styles.historyItem}>
                      <span style={styles.historyQuery}>🔍 {item.query}</span>
                      {item.destination_name && (
                        <span style={styles.historyDest}>{item.destination_name}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px 16px', maxWidth: '1000px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '24px', fontWeight: 800, color: '#064e3b', margin: 0 },
  logoutBtn: { padding: '8px 16px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' },
  statCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statNum: { display: 'block', fontSize: '32px', fontWeight: 800, color: '#16a34a', marginBottom: '8px' },
  statLabel: { fontSize: '14px', color: '#6b7280' },
  content: { backgroundColor: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid #f3f4f6', paddingBottom: '12px' },
  tabBtn: { padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px' },
  tabContent: { padding: '16px 0' },
  sectionTitle: { fontSize: '16px', fontWeight: 700, color: '#1f2937', marginBottom: '16px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' },
  destItem: { display: 'flex', gap: '12px', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '8px' },
  destImg: { width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' },
  destName: { fontSize: '14px', fontWeight: 700, color: '#1f2937', margin: '0 0 4px' },
  destMeta: { fontSize: '12px', color: '#6b7280', margin: 0 },
  bookmarks: {},
  history: {},
  historyList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  historyItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '8px' },
  historyQuery: { fontSize: '14px', color: '#374151', fontWeight: 500 },
  historyDest: { fontSize: '12px', color: '#16a34a' },
  emptyText: { color: '#6b7280', textAlign: 'center', padding: '40px' },
  loading: { textAlign: 'center', padding: '60px', color: '#6b7280' },
};
