import { FaStar, FaMapMarkerAlt, FaHashtag, FaRuler, FaChartBar, FaTrophy } from 'react-icons/fa';

export default function QuizPage() {
  return (
    <div style={{ paddingBottom: '80px', backgroundColor: '#f8fafc' }}>
      <section style={styles.header}>
        <h1 style={styles.title}><FaStar style={{ marginRight: '8px' }} /> Rekomendasi Personal</h1>
        <p style={styles.desc}>
          Jawab 4 pertanyaan singkat untuk mendapatkan rekomendasi destinasi wisata terbaik di Kebumen yang sesuai dengan preferensi Anda.
        </p>
      </section>

      <section style={styles.steps}>
        <div style={styles.container}>
          <div style={styles.stepGrid}>
              {[
                { num: '1', icon: <FaMapMarkerAlt />, title: 'Lokasi', desc: 'Aktifkan GPS untuk mendeteksi lokasi Anda' },
                { num: '2', icon: <><FaHashtag /> 1</>, title: 'Jarak', desc: 'Pilih preferensi jarak destinasi' },
                { num: '3', icon: <><FaHashtag /> 2</>, title: 'Pengunjung', desc: 'Pilih preferensi jumlah pengunjung' },
                { num: '4', icon: <><FaHashtag /> 3</>, title: 'Kategori', desc: 'Pilih kategori wisata favorit Anda' },
              ].map((step) => (
                <div key={step.num} style={styles.stepCard}>
                  <div style={styles.stepIcon}>{step.icon}</div>
                <h4 style={styles.stepTitle}>{step.title}</h4>
                <p style={styles.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <button
              style={styles.startBtn}
              onClick={() => {
                window.dispatchEvent(new Event('openQuiz'));
              }}
            >
              Mulai Kuesioner →
            </button>
            <p style={{ marginTop: '12px', fontSize: '13px', color: '#64748b' }}>
              atau cari langsung: <a href="/places" style={{ color: '#059669' }}>Lihat semua destinasi</a>
            </p>
          </div>
        </div>
      </section>

      <section style={styles.howSection}>
        <div style={styles.container}>
          <h2 style={styles.howTitle}><FaRuler style={{ marginRight: '8px' }} /> Bagaimana SPK Bekerja?</h2>
          <div style={styles.howGrid}>
            {[
              { icon: <FaChartBar />, title: 'Kriteria', text: 'Menggunakan 4 kriteria: Jarak (40%), Rating (30%), Harga Tiket (20%), Jumlah Pengunjung (10%)' },
              { icon: <FaMapMarkerAlt />, title: 'Lokasi', text: 'Menghitung jarak Haversine dari lokasi Anda ke setiap destinasi di Kabupaten Kebumen' },
              { icon: <FaTrophy />, title: 'Peringkat', text: 'Menghitung skor weighted sum dan menunjukkan 3 destinasi terbaik' },
            ].map((item) => (
              <div key={item.title} style={styles.howCard}>
                <span style={styles.howIcon}>{item.icon}</span>
                <h4 style={styles.howCardTitle}>{item.title}</h4>
                <p style={styles.howCardText}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  header: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    textAlign: 'center',
    padding: '48px 20px',
    borderBottom: '1px solid #1e293b',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 12px',
  },
  desc: {
    fontSize: '14px',
    color: '#94a3b8',
    margin: 0,
    maxWidth: '560px',
    marginLeft: 'auto',
    marginRight: 'auto',
    lineHeight: 1.7,
  },
  steps: { padding: '40px 0' },
  container: { maxWidth: '900px', margin: '0 auto', padding: '0 16px' },
  stepGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
  },
  stepCard: {
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    padding: '24px 16px',
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid #e2e8f0',
  },
  stepIcon: { display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', color: '#059669', fontSize: '24px' },
  stepTitle: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 6px',
  },
  stepDesc: {
    fontSize: '12px',
    color: '#64748b',
    margin: 0,
    lineHeight: 1.5,
  },
  startBtn: {
    padding: '14px 32px',
    fontSize: '16px',
    fontWeight: 700,
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  howSection: {
    padding: '40px 0',
    borderTop: '1px solid #e2e8f0',
  },
  howTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 20px',
    textAlign: 'center',
  },
  howGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '16px',
  },
  howCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    padding: '20px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  },
  howIcon: { display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px', color: '#059669', fontSize: '24px' },
  howCardTitle: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 8px',
  },
  howCardText: {
    fontSize: '13px',
    color: '#475569',
    margin: 0,
    lineHeight: 1.6,
  },
};
