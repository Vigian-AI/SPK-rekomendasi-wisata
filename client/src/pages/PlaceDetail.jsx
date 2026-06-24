import { useState, useEffect } from 'react';

export default function PlaceDetail({ placeId }) {
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (placeId) {
      setLoading(true);
      setPlace(null);
      setComments([]);
      fetch(`http://localhost:3001/api/destination/${placeId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.status === 'success') {
            setPlace(data.data);
            fetchComments(data.data.id);
          }
        })
        .catch((e) => console.error(e))
        .finally(() => setLoading(false));
    }
  }, [placeId]);

  const fetchComments = (destId) => {
    fetch(`http://localhost:3001/api/destination/${destId}/comments`)
      .then((r) => r.json())
      .then((data) => {
        if (data.status === 'success') setComments(data.data || []);
      })
      .catch(() => {});
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    const userId = localStorage.getItem('spkUserId') || '1';
    fetch('http://localhost:3001/api/destination/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, destination_id: placeId, comment: comment.trim() }),
    })
      .then((r) => r.json())
      .then(() => {
        setComment('');
        fetchComments(place.id);
      })
      .catch(() => alert('Gagal menambah komentar'))
      .finally(() => setSubmitting(false));
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#6b7280' }}>
        ⏳ Memuat detail destinasi...
      </div>
    );
  }

  if (!place) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <span style={{ fontSize: '48px' }}>😕</span>
        <h2>Destinasi tidak ditemukan</h2>
        <button style={styles.backBtn} onClick={() => window.history.back()}>
          ← Kembali
        </button>
      </div>
    );
  }

  const [lat, lng] = (place.longlat || '0,0').split(',').map(Number);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '40px' }}>
      {/* Hero Image */}
      <div style={styles.heroImg}>
        <img
          src={place.image || '/placeholder-destination.jpg'}
          alt={place.destination_name}
          style={styles.img}
          onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" fill="%23e5e7eb"><rect width="600" height="300"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="18" fill="%239ca3af">🖼️ Gambar</text></svg>'; }}
        />
        <div style={styles.heroOverlay} />
        <h1 style={styles.heroTitle}>{place.destination_name}</h1>
      </div>

      <div style={styles.content}>
        {/* Quick Info */}
        <div style={styles.infoBar}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Kategori</span>
            <span style={styles.infoPill}>{place.category}</span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>⭐ Rating</span>
            <span style={styles.infoVal}>{parseFloat(place.rating).toFixed(1)} / 5</span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>🎟️ Harga Tiket</span>
            <span style={styles.infoVal}>
              {place.harga_tiket > 0 ? `Rp ${Number(place.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>👥 Jumlah Pengunjung</span>
            <span style={styles.infoVal}>{Number(place.jumlah_pengunjung).toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Description */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>📝 Deskripsi</h2>
          <p style={styles.desc}>{place.description || 'Tidak ada deskripsi tersedia.'}</p>
        </section>

        {/* Map */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>🗺️ Peta Lokasi</h2>
          <div style={styles.mapWrap}>
            <iframe
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.05},${lat - 0.05},${lng + 0.05},${lat + 0.05}&layer=mapnik&marker=${lat},${lng}`}
              style={{ border: 0, width: '100%', height: '300px' }}
              title="Peta lokasi"
            />
            <p style={styles.mapCaption}>
              Koordinat: {lat.toFixed(4)}, {lng.toFixed(4)}
            </p>
          </div>
        </section>

        {/* Comments */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>💬 Komentar ({comments.length})</h2>
          <div style={styles.commentInput}>
            <textarea
              placeholder="Tulis komentar Anda..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={styles.textarea}
              rows={3}
            />
            <button
              style={{ ...styles.commentBtn, opacity: comment.trim() ? 1 : 0.5 }}
              onClick={handleAddComment}
              disabled={!comment.trim() || submitting}
            >
              {submitting ? 'Mengirim...' : 'Kirim Komentar'}
            </button>
          </div>
          <div style={styles.commentsList}>
            {comments.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                Belum ada komentar. Jadilah yang pertama!
              </p>
            ) : (
              comments.map((c) => (
                <div key={c.id} style={styles.commentItem}>
                  <div style={styles.commentAvatar}>
                    {(c.user?.username || c.user_id || '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <p style={styles.commentUser}>{c.user?.username || `User ${c.user_id}`}</p>
                    <p style={styles.commentText}>{c.comment}</p>
                    <p style={styles.commentDate}>
                      {c.created_at ? new Date(c.created_at).toLocaleDateString('id-ID') : ''}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Back */}
        <button style={styles.backBtn} onClick={() => window.history.back()}>
          ← Kembali ke Destinasi
        </button>
      </div>
    </div>
  );
}

const styles = {
  heroImg: {
    position: 'relative',
    height: '300px',
    overflow: 'hidden',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.7))',
  },
  heroTitle: {
    position: 'absolute',
    bottom: '20px',
    left: '20px',
    fontSize: 'clamp(18px, 4vw, 28px)',
    fontWeight: 800,
    color: '#fff',
    margin: 0,
    textShadow: '0 2px 6px rgba(0,0,0,0.5)',
  },
  content: { padding: '20px 16px' },
  infoBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    margin: '0 auto 24px',
    maxWidth: '1100px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  infoLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  infoPill: {
    display: 'inline-block',
    padding: '3px 10px',
    backgroundColor: '#dcfce7',
    color: '#16a34a',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: 600,
    textTransform: 'capitalize',
    width: 'fit-content',
  },
  infoVal: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1f2937',
  },
  section: {
    maxWidth: '1100px',
    margin: '0 auto 28px',
    padding: '0 16px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 12px',
  },
  desc: {
    fontSize: '15px',
    color: '#374151',
    lineHeight: 1.8,
    margin: 0,
  },
  mapWrap: {
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  mapCaption: {
    fontSize: '12px',
    color: '#6b7280',
    margin: '8px 0 0',
    fontFamily: 'monospace',
  },
  commentInput: {
    marginBottom: '20px',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    fontSize: '14px',
    border: '2px solid #d1d5db',
    borderRadius: '10px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
  },
  commentBtn: {
    marginTop: '8px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  commentItem: {
    display: 'flex',
    gap: '12px',
    backgroundColor: '#f9fafb',
    padding: '14px',
    borderRadius: '12px',
  },
  commentAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#16a34a',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '15px',
    flexShrink: 0,
  },
  commentUser: {
    margin: 0,
    fontSize: '13px',
    fontWeight: 600,
    color: '#1f2937',
  },
  commentText: {
    margin: '4px 0',
    fontSize: '14px',
    color: '#374151',
    lineHeight: 1.5,
  },
  commentDate: {
    margin: 0,
    fontSize: '11px',
    color: '#9ca3af',
  },
  backBtn: {
    display: 'block',
    margin: '0 auto',
    padding: '12px 28px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
};
