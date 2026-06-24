import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Beranda', icon: HomeIcon },
  { path: '/quiz', label: 'Rekomendasi', icon: CompassIcon },
  { path: '/places', label: 'Destinasi', icon: BookmarkIcon },
  { path: '/profile', label: 'Akun', icon: UserIcon },
];

function HomeIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? '#16a34a' : 'none'} stroke={active ? '#16a34a' : '#6b7280'} strokeWidth="2">
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CompassIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#16a34a' : '#6b7280'} strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" fill={active ? '#16a34a' : 'none'} />
    </svg>
  );
}

function BookmarkIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? '#16a34a' : 'none'} stroke={active ? '#16a34a' : '#6b7280'} strokeWidth="2">
      <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#16a34a' : '#6b7280'} strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 00-16 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav style={styles.nav}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path ||
          (item.path === '/quiz' && location.pathname === '/results');
        const handleClick = () => {
          if (item.path === '/quiz') {
            window.dispatchEvent(new Event('openQuiz'));
          } else {
            navigate(item.path);
          }
        };
        return (
          <button key={item.path} onClick={handleClick} style={styles.button}>
            <Icon active={isActive} />
            <span style={{ ...styles.label, color: isActive ? '#16a34a' : '#6b7280' }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

const styles = {
  nav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTop: '1px solid #e5e7eb',
    padding: '8px 0',
    paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
    zIndex: 1000,
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
  },
  button: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 12px',
    borderRadius: '8px',
    transition: 'all 0.2s',
  },
  label: {
    fontSize: '11px',
    fontWeight: 500,
    transition: 'color 0.2s',
  },
};
