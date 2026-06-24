import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import QuizFlow from './components/QuizFlow';
import Home from './pages/Home';
import Results from './pages/Results';
import Places from './pages/Places';
import PlaceDetail from './pages/PlaceDetail';
import Find from './pages/Find';

function Layout() {
  return (
    <>
      <main style={{ minHeight: '100vh', backgroundColor: '#ffffff' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/places" element={<PlacesPage />} />
          <Route path="/places/:id" element={<PlaceDetailPage />} />
          <Route path="/find" element={<FindPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Navigation />
      <Footer />
      <QuizProvider />
    </>
  );
}

function QuizProvider() {
  const [showQuiz, setShowQuiz] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setShowQuiz(true);
    window.addEventListener('openQuiz', handler);
    return () => window.removeEventListener('openQuiz', handler);
  }, []);

  const handleQuizSubmit = async (payload) => {
    const res = await fetch('http://localhost:3001/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    localStorage.setItem('spkResult', JSON.stringify(data));
    setShowQuiz(false);
    navigate('/results');
  };

  if (!showQuiz) return null;
  return <QuizFlow isOpen={showQuiz} onClose={() => setShowQuiz(false)} onSubmit={handleQuizSubmit} />;
}

function HomePage() {
  const navigate = useNavigate();
  return <Home onOpenQuiz={() => navigate('/quiz')} />;
}

function ResultsPage() { return <Results />; }
function PlacesPage() { return <Places />; }
function PlaceDetailPage() { return <PlaceDetail />; }
function FindPage() {
  const params = new URLSearchParams(window.location.search);
  return <Find searchQuery={params.get('query') || ''} />;
}
function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px', color: '#6b7280' }}>
      <span style={{ fontSize: '48px' }}>😕</span>
      <h2>Halaman tidak ditemukan</h2>
      <a href="/" style={{ color: '#16a34a', fontWeight: 600 }}>
        ← Kembali ke Beranda
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
