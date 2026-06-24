export default function QuizPage() {
  return (
    <div style={{ paddingBottom: '80px' }}>
      <section style={styles.header}>
        <h1 style={styles.title}>✨ Rekomendasi Personal</h1>
        <p style={styles.desc}>
          Jawab 4 pertanyaan singkat untuk mendapatkan rekomendasi destinasi wisata terbaik di Kebumen yang sesuai dengan preferensi Anda.
        </p>
      </section>

      <section style={styles.steps}>
        <div style={styles.container}>
          <div style={styles.stepGrid}>
            {[
              { num: '1', icon: '📍', title: 'Lokasi', desc: 'Aktifkan GPS untuk mendeteksi lokasi Anda' },
              { num: '2', icon: '1️⃣', title: 'Jarak', desc: 'Pilih preferensi jarak destinasi' },
              { num: '3', icon: '2️⃣', title: 'Pengunjung', desc: 'Pilih preferensi jumlah pengunjung' },
              { num: '4', icon: '3️⃣', title: 'Kategori', desc: 'Pilih kategori wisata favorit Anda' },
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
            <p style={{ marginTop: '12px', fontSize: '13px', color: '#6b7280' }}>
              atau cari langsung: <a href="/places" style={{ color: '#16a34a' }}>Lihat semua destinasi</a>
            </p>
          </div>
        </div>
      </section>

      <section style={styles.howSection}>
        <div style={styles.container}>
          <h2 style={styles.howTitle}>📐 Bagaimana SPK Bekerja?</h2>
          <div style={styles.howGrid}>
            {[
              { icon: '📊', title: 'Kriteria', text: 'Menggunakan 4 kriteria: Jarak (40%), Rating (30%), Harga Tiket (20%), Jumlah Pengunjung (10%)' },
              { icon: '📍', title: 'Lokasi', text: 'Menghitung jarak Haversine dari lokasi Anda ke setiap destinasi di Kabupaten Kebumen' },
              { icon: '🏆', title: 'Peringkat', text: 'Menghitung skor weighted sum dan menunjukkan 3 destinasi terbaik' },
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
    background: 'linear-gradient(135deg, #064e3b, #047857)',
    color: '#fff',
    textAlign: 'center',
    padding: '48px 20px',
  },
  title: {
    fontSize: 'clamp(22px, 5vw, 30px)',
    fontWeight: 800,
    margin: '0 0 12px',
  },
  desc: {
    fontSize: '14px',
    color: '#bbf7d0',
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
    backgroundColor: '#fff',
    borderRadius: '14px',
    padding: '24px 16px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
  },
  stepIcon: { fontSize: '30px', marginBottom: '10px' },
  stepTitle: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 6px',
  },
  stepDesc: {
    fontSize: '12px',
    color: '#6b7280',
    margin: 0,
    lineHeight: 1.5,
  },
  startBtn: {
    padding: '14px 32px',
    fontSize: '16px',
    fontWeight: 700,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(22,163,74,0.35)',
  },
  howSection: {
    padding: '40px 0',
    borderTop: '1px solid #f3f4f6',
  },
  howTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1f2937',
    margin: '0 0 20px',
    textAlign: 'center',
  },
  howGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '16px',
  },
  howCard: {
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '14px',
    padding: '20px',
  },
  howIcon: { fontSize: '28px', display: 'block', marginBottom: '8px' },
  howCardTitle: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#064e3b',
    margin: '0 0 8px',
  },
  howCardText: {
    fontSize: '13px',
    color: '#374151',
    margin: 0,
    lineHeight: 1.6,
  },
};
