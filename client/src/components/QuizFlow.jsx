import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function QuizModal({ isOpen, onClose, onSubmit }) {
  const [step, setStep] = useState(0);
  const [userLongLat, setUserLongLat] = useState('');
  const [locationName, setLocationName] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    distance: null,
    jumlah_pengunjung: null,
    harga_tiket: null,
  });
  const [categories, setCategories] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setPreferences({ distance: null, jumlah_pengunjung: null, harga_tiket: null });
      setCategories([]);
      setUserLongLat('');
      setLocationName('');
    }
  }, [isOpen]);

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert('Browser Anda tidak mendukung geolokasi');
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const coordStr = `${lat},${lng}`;
        setUserLongLat(coordStr);

        fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=AIzaSyBFw0QsbyPJWENSFlwA0XdGWXQ7UMpGeYc`)
          .then((r) => r.json())
          .then((data) => {
            if (data.results && data.results[0]) {
              setLocationName(data.results[0].formatted_address);
            }
            setLocationLoading(false);
          })
          .catch(() => setLocationLoading(false));
      },
      (err) => {
        alert('Tidak dapat mengakses lokasi: ' + err.message);
        setLocationLoading(false);
      }
    );
  };

  const handlePreference = (type, value) => {
    setPreferences((prev) => ({ ...prev, [type]: value }));
  };

  const toggleCategory = (cat) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleNext = () => {
    if (step === 0 && !userLongLat) {
      alert('Mohon izinkan akses lokasi untuk hasil rekomendasi yang lebih akurat');
      getLocation();
      return;
    }
    if (step === 1 && preferences.distance === null) return alert('Pilih salah satu opsi');
    if (step === 2 && preferences.jumlah_pengunjung === null) return alert('Pilih salah satu opsi');
    if (step === 3 && preferences.harga_tiket === null) return alert('Pilih salah satu opsi');
    if (step < 4) setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    if (!userLongLat) return alert('Lokasi diperlukan');
    if (categories.length === 0) return alert('Pilih minimal satu kategori');

    const prefsPayload = [
      { type: 'distance', value: String(preferences.distance) },
      { type: 'jumlah_pengunjung', value: String(preferences.jumlah_pengunjung) },
      { type: 'harga_tiket', value: String(preferences.harga_tiket) },
    ];

    try {
      await onSubmit({ preferences: prefsPayload, userLongLat });
      onClose();
      navigate('/results');
    } catch (err) {
      alert('Gagal memproses rekomendasi: ' + err.message);
    }
  };

  if (!isOpen) return null;

  const totalSteps = 5;

  const categoryOptions = [
    { value: 'alam', label: 'Keindahan Alam', emoji: '🏔️' },
    { value: 'budaya', label: 'Budaya & Sejarah', emoji: '🏯' },
    { value: 'kuliner', label: 'Wisata Kuliner', emoji: '🍜' },
    { value: 'religi', label: 'Religi', emoji: '🕌' },
    { value: 'sejarah', label: 'Sejarah', emoji: '📜' },
    { value: 'pantai', label: 'Pantai', emoji: '🏖️' },
    { value: 'edukasi', label: 'Edukasi', emoji: '📚' },
    { value: 'keluarga', label: 'Keluarga', emoji: '👨‍👩‍👧' },
  ];

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>✕</button>

        <div style={styles.header}>
          <h2 style={styles.title}>Cari Wisata di Kebumen</h2>
          <p style={styles.subtitle}>Langkah {step} dari {totalSteps}</p>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${(step / totalSteps) * 100}%` }} />
          </div>
        </div>

        <div style={styles.body}>
          {step === 0 && (
            <div>
              <h3 style={styles.qTitle}>📍 Lokasi Anda</h3>
              <p style={styles.qDesc}>Aktifkan lokasi agar kami dapat merekomendasikan tempat terdekat.</p>
              {!userLongLat ? (
                <button style={styles.locateBtn} onClick={getLocation}>
                  {locationLoading ? '⏳ Mendeteksi lokasi...' : '📍 Deteksi Lokasi Saya'}
                </button>
              ) : (
                <div style={styles.locationInfo}>
                  <p style={styles.coordText}>{userLongLat}</p>
                  {locationName && <p style={styles.locName}>{locationName}</p>}
                  <button style={styles.smallBtn} onClick={getLocation}>Ubah Lokasi</button>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 style={styles.qTitle}>1️⃣ Jarak</h3>
              <p style={styles.qDesc}>Apakah Anda ingin destinasi yang dekat dari lokasi Anda?</p>
              <div style={styles.radioGroup}>
                {['Ya, dekatlah', 'Tidak, jauh boleh'].map((opt) => {
                  const val = opt.startsWith('Ya') ? 'true' : 'false';
                  return (
                    <button
                      key={val}
                      onClick={() => handlePreference('distance', val)}
                      style={{
                        ...styles.radioBtn,
                        backgroundColor: preferences.distance === val ? '#16a34a' : '#f3f4f6',
                        color: preferences.distance === val ? '#fff' : '#374151',
                        border: `2px solid ${preferences.distance === val ? '#16a34a' : '#d1d5db'}`,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 style={styles.qTitle}>2️⃣ Ramai Pengunjung</h3>
              <p style={styles.qDesc}>Apakah Anda lebih suka destinasi yang ramai pengunjung?</p>
              <div style={styles.radioGroup}>
                {['Ya, ramai', 'Tidak, sepi'].map((opt) => {
                  const val = opt.startsWith('Ya') ? 'true' : 'false';
                  return (
                    <button
                      key={val}
                      onClick={() => handlePreference('jumlah_pengunjung', val)}
                      style={{
                        ...styles.radioBtn,
                        backgroundColor: preferences.jumlah_pengunjung === val ? '#16a34a' : '#f3f4f6',
                        color: preferences.jumlah_pengunjung === val ? '#fff' : '#374151',
                        border: `2px solid ${preferences.jumlah_pengunjung === val ? '#16a34a' : '#d1d5db'}`,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 style={styles.qTitle}>3️⃣ Harga Tiket</h3>
              <p style={styles.qDesc}>Apakah Anda lebih suka destinasi tanpa tiket masuk?</p>
              <div style={styles.radioGroup}>
                {['Ya, lebih murah/gratis', 'Tidak, harga bebas'].map((opt) => {
                  const val = opt.startsWith('Ya') ? 'true' : 'false';
                  return (
                    <button
                      key={val}
                      onClick={() => handlePreference('harga_tiket', val)}
                      style={{
                        ...styles.radioBtn,
                        backgroundColor: preferences.harga_tiket === val ? '#16a34a' : '#f3f4f6',
                        color: preferences.harga_tiket === val ? '#fff' : '#374151',
                        border: `2px solid ${preferences.harga_tiket === val ? '#16a34a' : '#d1d5db'}`,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 style={styles.qTitle}>4️⃣ Kategori wisata</h3>
              <p style={styles.qDesc}>Pilih kategori wisata yang Anda sukai (bisa lebih dari satu)</p>
              <div style={styles.checkboxGroup}>
                {categoryOptions.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => toggleCategory(cat.value)}
                    style={{
                      ...styles.checkboxBtn,
                      backgroundColor: categories.includes(cat.value) ? '#16a34a' : '#f3f4f6',
                      color: categories.includes(cat.value) ? '#fff' : '#374151',
                      border: `2px solid ${categories.includes(cat.value) ? '#16a34a' : '#d1d5db'}`,
                    }}
                  >
                    <span style={styles.catEmoji}>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={styles.footer}>
          {step > 0 && (
            <button style={styles.backBtn} onClick={handleBack}>
              ← Kembali
            </button>
          )}
          {step < totalSteps ? (
            <button style={styles.nextBtn} onClick={handleNext}>
              Selanjutnya →
            </button>
          ) : (
            <button style={{ ...styles.nextBtn, backgroundColor: '#15803d' }} onClick={handleSubmit}>
              🔍 Cari Rekomendasi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '16px',
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    maxWidth: '520px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    position: 'relative',
    padding: '24px',
  },
  closeBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: '#f3f4f6',
    border: 'none',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
    paddingTop: '8px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 4px',
  },
  subtitle: {
    fontSize: '13px',
    color: '#6b7280',
    margin: '0 0 12px',
  },
  progressBar: {
    height: '6px',
    backgroundColor: '#e5e7eb',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: '3px',
    transition: 'width 0.3s',
  },
  body: {
    minHeight: '200px',
    padding: '8px 0',
  },
  qTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 8px',
  },
  qDesc: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 20px',
    lineHeight: 1.6,
  },
  locateBtn: {
    display: 'block',
    width: '100%',
    padding: '14px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
  },
  locationInfo: {
    textAlign: 'center',
    padding: '16px',
    backgroundColor: '#f0fdf4',
    borderRadius: '12px',
    border: '1px solid #16a34a',
  },
  coordText: {
    fontSize: '13px',
    color: '#6b7280',
    margin: '0 0 4px',
    fontFamily: 'monospace',
  },
  locName: {
    fontSize: '14px',
    color: '#1f2937',
    fontWeight: 600,
    margin: '0 0 8px',
  },
  smallBtn: {
    padding: '8px 16px',
    fontSize: '13px',
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  radioBtn: {
    padding: '14px 20px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: 500,
    textAlign: 'left',
    transition: 'all 0.15s',
  },
  checkboxGroup: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
  },
  checkboxBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    transition: 'all 0.15s',
  },
  catEmoji: { fontSize: '16px' },
  footer: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px solid #f3f4f6',
  },
  backBtn: {
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: 'none',
    cursor: 'pointer',
  },
  nextBtn: {
    padding: '10px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
  },
};
