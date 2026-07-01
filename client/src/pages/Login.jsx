import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      // Validation for register
      if (!formData.username || !formData.email || !formData.password) {
        setError('Semua field harus diisi');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Password tidak cocok');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password minimal 6 karakter');
        return;
      }

      try {
        setLoading(true);
        const res = await fetch('http://localhost:3001/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        
        if (res.ok) {
          alert('Registrasi berhasil! Silakan login.');
          setIsRegister(false);
          setFormData({ username: '', email: '', password: '', confirmPassword: '' });
        } else {
          setError(data.message || 'Registrasi gagal');
        }
      } catch (err) {
        setError('Gagal terhubung ke server');
      } finally {
        setLoading(false);
      }
    } else {
      // Validation for login
      if (!formData.username && !formData.email) {
        setError('Username atau email harus diisi');
        return;
      }
      if (!formData.password) {
        setError('Password harus diisi');
        return;
      }

      try {
        setLoading(true);
        const res = await fetch('http://localhost:3001/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usernameOrEmail: formData.username || formData.email,
            password: formData.password,
          }),
        });
        const data = await res.json();
        
        if (res.ok) {
          localStorage.setItem('spkUser', JSON.stringify(data.user));
          alert('Login berhasil!');
          navigate('/');
        } else {
          setError(data.message || 'Login gagal');
        }
      } catch (err) {
        setError('Gagal terhubung ke server');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          {isRegister ? 'Daftar Akun' : 'Masuk ke Akun'}
        </h1>
        <p style={styles.subtitle}>
          {isRegister 
            ? 'Buat akun baru untuk menyimpan preferensi wisata Anda' 
            : 'Masuk untuk mendapatkan rekomendasi wisata terbaik'}
        </p>

        {error && (
          <div style={styles.errorBox}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Masukkan username"
                style={styles.input}
              />
            </div>
          )}

          {isRegister && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Masukkan email"
                style={styles.input}
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>
              {isRegister ? (formData.username ? 'Password' : 'Username / Email') : 'Username / Email'}
            </label>
            <input
              type="text"
              name={isRegister ? 'password' : 'username'}
              value={isRegister ? formData.password : formData.username}
              onChange={handleChange}
              placeholder={isRegister ? 'Masukkan password' : 'Masukkan username atau email'}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Masukkan password"
              style={styles.input}
            />
          </div>

          {isRegister && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Konfirmasi Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi password"
                style={styles.input}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.6 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading 
              ? (isRegister ? 'Mendaftar...' : 'Memproses...') 
              : (isRegister ? 'Daftar' : 'Masuk')
            }
          </button>
        </form>

        <p style={styles.toggleText}>
          {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setFormData({ username: '', email: '', password: '', confirmPassword: '' });
            }}
            style={styles.toggleBtn}
          >
            {isRegister ? 'Masuk di sini' : 'Daftar di sini'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)',
    padding: '20px',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  },
  title: {
    fontSize: '24px',
    fontWeight: 800,
    color: '#064e3b',
    margin: '0 0 8px',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 30px',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fca5a5',
    color: '#b91c1c',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#374151',
  },
  input: {
    padding: '12px 16px',
    fontSize: '14px',
    border: '2px solid #d1d5db',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  submitBtn: {
    padding: '14px',
    fontSize: '15px',
    fontWeight: 600,
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  toggleText: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '20px',
  },
  toggleBtn: {
    color: '#16a34a',
    fontWeight: 600,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
};
