import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { FaMeh } from 'react-icons/fa';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import QuizFlow from './components/QuizFlow';
import Home from './pages/Home';
import Results from './pages/Results';
import Places from './pages/Places';
import PlaceDetail from './pages/PlaceDetail';
import Find from './pages/Find';
import Quiz from './pages/Quiz';
import api from './api';

function Layout() {
  return (
    <>
      <main style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quiz" element={<Quiz />} />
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
    const res = await api.predict(payload.preferences, payload.userLongLat);
    localStorage.setItem('spkResult', JSON.stringify(res));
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
    <div style={{ textAlign: 'center', padding: '80px 20px', color: '#64748b' }}>
      <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}><FaMeh /></span>
      <h2 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>Halaman tidak ditemukan</h2>
      <a href="/" style={{ color: '#059669', fontWeight: 600 }}>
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
