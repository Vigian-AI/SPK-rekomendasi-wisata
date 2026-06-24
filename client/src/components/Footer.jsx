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
    backgroundColor: '#064e3b',
    color: '#d1fae5',
    padding: '32px 16px',
    textAlign: 'center',
  },
  inner: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  brand: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#ffffff',
    display: 'block',
    marginBottom: '8px',
  },
  text: {
    fontSize: '14px',
    color: '#a7f3d0',
    margin: '4px 0',
  },
  copyright: {
    fontSize: '12px',
    color: '#6ee7b7',
    marginTop: '16px',
  },
};
