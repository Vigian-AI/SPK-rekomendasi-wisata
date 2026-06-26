import { useState, useEffect } from 'react';
import { FaHourglassHalf, FaMeh, FaStar, FaTicketAlt, FaUsers, FaEdit, FaMap, FaComment, FaArrowLeft } from 'react-icons/fa';
import api from '../api';

export default function PlaceDetail({ placeId }) {
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (placeId) {
      setLoading(true);
      setPlace(null);
      setComments([]);
      api.getDestination(placeId)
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

  const fetchComments = () => {
    api.searchDestinations('').catch(() => setComments([]));
  };

  const handleAddComment = () => {
    if (!comment.trim() || !place) return;
    const _userId = localStorage.getItem('spkUserId') || '1';
    fetch(`/api/destination/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: _userId, destination_id: place.id, comment: comment.trim() }),
    })
      .then((r) => r.json())
      .then(() => {
        setComment('');
        api.getDestination(place.id).then((data) => {
          if (data.status === 'success') fetchComments();
        }).catch(() => {});
      })
      .catch(() => alert('Gagal menambah komentar'));
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#64748b', backgroundColor: '#f8fafc' }}>
        <FaHourglassHalf style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }} />
        Memuat detail destinasi...</div>
    );
  }

  if (!place) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#f8fafc' }}>
        <FaMeh style={{ fontSize: '48px', marginBottom: '16px', display: 'block', color: '#94a3b8' }} />
        <h2 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>Destinasi tidak ditemukan</h2>
        <button style={styles.backBtn} onClick={() => window.history.back()}>
          <FaArrowLeft style={{ marginRight: '8px' }} /> Kembali ke Destinasi
        </button>
      </div>
    );
  }

  const [lat, lng] = (place.longlat || '0,0').split(',').map(Number);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '40px', backgroundColor: '#f8fafc' }}>
      {/* Hero Image */}
      <div style={styles.heroImg}>
        <img
          src={place.image || '/placeholder-destination.jpg'}
          alt={place.destination_name}
          style={styles.img}
          onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" fill="%23e2e8f0"><rect width="600" height="300"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="18" fill="%2394a3b8">Gambar</text></svg>'; }}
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
            <span style={styles.infoLabel}><FaStar style={{ marginRight: '4px' }} /> Rating</span>
            <span style={styles.infoVal}>{parseFloat(place.rating).toFixed(1)} / 5</span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}><FaTicketAlt style={{ marginRight: '4px' }} /> Harga Tiket</span>
            <span style={styles.infoVal}>
              {place.harga_tiket > 0 ? `Rp ${Number(place.harga_tiket).toLocaleString('id-ID')}` : 'Gratis'}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}><FaUsers style={{ marginRight: '4px' }} /> Jumlah Pengunjung</span>
            <span style={styles.infoVal}>{Number(place.jumlah_pengunjung).toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Description */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}><FaEdit style={{ marginRight: '8px' }} /> Deskripsi</h2>
          <p style={styles.desc}>{place.description || 'Tidak ada deskripsi tersedia.'}</p>
        </section>

        {/* Map */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}><FaMap style={{ marginRight: '8px' }} /> Peta Lokasi</h2>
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
          <h2 style={styles.sectionTitle}><FaComment style={{ marginRight: '8px' }} /> Komentar ({comments.length})</h2>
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
              disabled={!comment.trim()}
            >
              Kirim Komentar
            </button>
          </div>
          <div style={styles.commentsList}>
            {comments.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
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
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <button style={styles.backBtn} onClick={() => window.history.back()}>
            <FaArrowLeft style={{ marginRight: '8px' }} /> Kembali ke Destinasi
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  heroImg: {
    position: 'relative',
    height: '300px',
    overflow: 'hidden',
    backgroundColor: '#e2e8f0',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to bottom, rgba(15,23,42,0.2), rgba(15,23,42,0.7))',
  },
  heroTitle: {
    position: 'absolute',
    bottom: '20px',
    left: '20px',
    fontSize: 'clamp(18px, 4vw, 28px)',
    fontWeight: 800,
    color: '#ffffff',
    margin: 0,
  },
  content: { padding: '20px 16px', backgroundColor: '#f8fafc' },
  infoBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    margin: '0 auto 24px',
    maxWidth: '1100px',
    border: '1px solid #e2e8f0',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  infoLabel: {
    fontSize: '11px',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center',
  },
  infoPill: {
    display: 'inline-block',
    padding: '3px 10px',
    backgroundColor: '#f1f5f9',
    borderRadius: '2px',
    fontSize: '13px',
    fontWeight: 600,
    textTransform: 'capitalize',
    width: 'fit-content',
    color: '#059669',
    border: '1px solid #e2e8f0',
  },
  infoVal: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
  section: {
    maxWidth: '1100px',
    margin: '0 auto 28px',
    padding: '0 16px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 12px',
    display: 'flex',
    alignItems: 'center',
  },
  desc: {
    fontSize: '15px',
    color: '#475569',
    lineHeight: 1.8,
    margin: 0,
  },
  mapWrap: {
    borderRadius: '4px',
    overflow: 'hidden',
    border: '1px solid #e2e8f0',
  },
  mapCaption: {
    fontSize: '12px',
    color: '#64748b',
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
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  commentBtn: {
    marginTop: '8px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  commentItem: {
    display: 'flex',
    gap: '12px',
    backgroundColor: '#ffffff',
    padding: '14px',
    borderRadius: '4px',
    border: '1px solid #e2e8f0',
  },
  commentAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '4px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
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
    color: '#0f172a',
  },
  commentText: {
    margin: '4px 0',
    fontSize: '14px',
    color: '#475569',
    lineHeight: 1.5,
  },
  commentDate: {
    margin: 0,
    fontSize: '11px',
    color: '#94a3b8',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '12px 28px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
};
