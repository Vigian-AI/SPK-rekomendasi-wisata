export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <span style={styles.brand}>SPK Wisata Kebumen</span>
        <p style={styles.text}>
          Sistem Pendukung Keputusan Rekomendasi Wisata Kabupaten Kebumen
        </p>
        <p style={styles.copyright}>
          &copy; {new Date().getFullYear()} SPK Rekomendasi Wisata Kebumen
        </p>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: '#0f172a',
    color: '#94a3b8',
    padding: '32px 16px',
    textAlign: 'center',
    borderTop: '1px solid #1e293b',
  },
  inner: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  brand: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#f8fafc',
    display: 'block',
    marginBottom: '8px',
  },
  text: {
    fontSize: '14px',
    color: '#64748b',
    margin: '4px 0',
  },
  copyright: {
    fontSize: '12px',
    color: '#475569',
    marginTop: '16px',
  },
};
