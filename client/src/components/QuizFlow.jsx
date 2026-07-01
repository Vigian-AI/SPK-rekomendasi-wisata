import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMapMarkerAlt, FaSearch, FaMountain, FaLandmark, FaUtensils, FaMosque, FaScroll, FaUmbrellaBeach, FaBook, FaUserFriends, FaTimes, FaHashtag } from 'react-icons/fa';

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

        fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${import.meta.env.VITE_GOOGLE_MAPS_KEY || ''}`)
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
    if (step < totalSteps) setStep((s) => s + 1);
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
      await onSubmit({ preferences: prefsPayload, userLongLat, categories });
      onClose();
      navigate('/results');
    } catch (err) {
      alert('Gagal memproses rekomendasi: ' + err.message);
    }
  };

  if (!isOpen) return null;

  const totalSteps = 4;

  const categoryOptions = [
    { value: 'alam', label: 'Keindahan Alam', icon: <FaMountain /> },
    { value: 'budaya', label: 'Budaya & Sejarah', icon: <FaLandmark /> },
    { value: 'kuliner', label: 'Wisata Kuliner', icon: <FaUtensils /> },
    { value: 'religi', label: 'Religi', icon: <FaMosque /> },
    { value: 'sejarah', label: 'Sejarah', icon: <FaScroll /> },
    { value: 'pantai', label: 'Pantai', icon: <FaUmbrellaBeach /> },
    { value: 'edukasi', label: 'Edukasi', icon: <FaBook /> },
    { value: 'keluarga', label: 'Keluarga', icon: <FaUserFriends /> },
  ];

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}><FaTimes /></button>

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
              <h3 style={styles.qTitle}><FaMapMarkerAlt style={{ marginRight: '8px' }} /> Lokasi Anda</h3>
              <p style={styles.qDesc}>Aktifkan lokasi agar kami dapat merekomendasikan tempat terdekat.</p>
              {!userLongLat ? (
                <button style={styles.locateBtn} onClick={getLocation}>
                  {locationLoading ? <><FaMapMarkerAlt style={{ marginRight: '8px' }} /> Mendeteksi lokasi...</> : <><FaMapMarkerAlt style={{ marginRight: '8px' }} /> Deteksi Lokasi Saya</>}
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
              <h3 style={styles.qTitle}><FaHashtag style={{ marginRight: '8px' }} /> Jarak</h3>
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
                        backgroundColor: preferences.distance === val ? '#059669' : '#f8fafc',
                        color: preferences.distance === val ? '#ffffff' : '#0f172a',
                        border: `1px solid ${preferences.distance === val ? '#059669' : '#e2e8f0'}`,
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
              <h3 style={styles.qTitle}><FaHashtag style={{ marginRight: '8px' }} /> Ramai Pengunjung</h3>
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
                        backgroundColor: preferences.jumlah_pengunjung === val ? '#059669' : '#f8fafc',
                        color: preferences.jumlah_pengunjung === val ? '#ffffff' : '#0f172a',
                        border: `1px solid ${preferences.jumlah_pengunjung === val ? '#059669' : '#e2e8f0'}`,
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
              <h3 style={styles.qTitle}><FaHashtag style={{ marginRight: '8px' }} /> Harga Tiket</h3>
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
                        backgroundColor: preferences.harga_tiket === val ? '#059669' : '#f8fafc',
                        color: preferences.harga_tiket === val ? '#ffffff' : '#0f172a',
                        border: `1px solid ${preferences.harga_tiket === val ? '#059669' : '#e2e8f0'}`,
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
              <h3 style={styles.qTitle}><FaHashtag style={{ marginRight: '8px' }} /> Kategori wisata</h3>
              <p style={styles.qDesc}>Pilih kategori wisata yang Anda sukai (bisa lebih dari satu)</p>
              <div style={styles.checkboxGroup}>
                {categoryOptions.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => toggleCategory(cat.value)}
                    style={{
                      ...styles.checkboxBtn,
                      backgroundColor: categories.includes(cat.value) ? '#059669' : '#f8fafc',
                      color: categories.includes(cat.value) ? '#ffffff' : '#0f172a',
                      border: `1px solid ${categories.includes(cat.value) ? '#059669' : '#e2e8f0'}`,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', marginRight: '8px', color: categories.includes(cat.value) ? '#ffffff' : '#059669' }}>{cat.icon}</span>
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
              Kembali
            </button>
          )}
          {step < totalSteps ? (
            <button style={styles.nextBtn} onClick={handleNext}>
              Selanjutnya
            </button>
          ) : (
            <button style={styles.nextBtn} onClick={handleSubmit}>
              <FaSearch style={{ marginRight: '8px' }} /> Cari Rekomendasi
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
    backgroundColor: 'rgba(15,23,42,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '16px',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    maxWidth: '520px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    position: 'relative',
    padding: '24px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.04)',
    border: '1px solid #e2e8f0',
  },
  closeBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '4px',
    width: '32px',
    height: '32px',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#475569',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
    paddingTop: '8px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 4px',
  },
  subtitle: {
    fontSize: '13px',
    color: '#64748b',
    margin: '0 0 12px',
  },
  progressBar: {
    height: '4px',
    backgroundColor: '#e2e8f0',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#059669',
    borderRadius: '2px',
    transition: 'width 0.2s',
  },
  body: {
    minHeight: '200px',
    padding: '8px 0',
  },
  qTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
  },
  qDesc: {
    fontSize: '14px',
    color: '#64748b',
    margin: '0 0 20px',
    lineHeight: 1.6,
  },
  locateBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationInfo: {
    textAlign: 'center',
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '4px',
    border: '1px solid #e2e8f0',
  },
  coordText: {
    fontSize: '13px',
    color: '#64748b',
    margin: '0 0 4px',
    fontFamily: 'monospace',
  },
  locName: {
    fontSize: '14px',
    color: '#0f172a',
    fontWeight: 600,
    margin: '0 0 8px',
  },
  smallBtn: {
    padding: '8px 16px',
    fontSize: '13px',
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  radioBtn: {
    padding: '14px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: 500,
    textAlign: 'left',
    transition: 'all 0.15s',
    border: '1px solid #e2e8f0',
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
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    transition: 'all 0.15s',
    border: '1px solid #e2e8f0',
  },
  footer: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px solid #e2e8f0',
  },
  backBtn: {
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#f1f5f9',
    color: '#0f172a',
    border: '1px solid #e2e8f0',
    cursor: 'pointer',
  },
  nextBtn: {
    padding: '10px 24px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 600,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
    display: 'flex',
    alignItems: 'center',
  },
};
