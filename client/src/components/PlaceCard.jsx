import { useState } from 'react';

export default function PlaceCard({ place, onNavigate }) {
  const [imgError, setImgError] = useState(false);

  const handleClick = () => {
    if (onNavigate) onNavigate(place.id);
  };

  const imgSrc = imgError || !place.image ? '/placeholder-destination.jpg' : place.image;

  return (
    <div onClick={handleClick} style={styles.card}>
      <div style={styles.imageWrapper}>
        <img
          src={imgSrc}
          alt={place.destination_name}
          style={styles.image}
          onError={() => setImgError(true)}
        />
        <span style={styles.category}>{place.category}</span>
      </div>
      <div style={styles.body}>
        <h3 style={styles.title}>{place.destination_name}</h3>
        <p style={styles.desc}>{place.description}</p>
        <div style={styles.meta}>
          <span style={styles.rating}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#d97706" stroke="none" style={{ marginRight: '4px' }}>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {parseFloat(place.rating).toFixed(1)}
          </span>
          <span style={styles.price}>
            {place.harga_tiket == 0 ? 'Gratis' : `Rp ${Number(place.harga_tiket).toLocaleString('id-ID')}`}
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    cursor: 'pointer',
    transition: 'transform 0.15s, box-shadow 0.15s',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e2e8f0',
  },
  imageWrapper: {
    position: 'relative',
    height: '180px',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  category: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    padding: '3px 10px',
    borderRadius: '2px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'capitalize',
  },
  body: {
    padding: '14px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 700,
    color: '#0f172a',
    lineHeight: 1.3,
  },
  desc: {
    margin: 0,
    fontSize: '13px',
    color: '#64748b',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  meta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: '8px',
    borderTop: '1px solid #f1f5f9',
    fontSize: '13px',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    color: '#d97706',
    fontWeight: 600,
  },
  price: {
    color: '#059669',
    fontWeight: 600,
  },
};
