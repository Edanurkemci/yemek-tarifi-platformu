import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import HomePage from './pages/HomePage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import RecipeFormPage from './pages/RecipeFormPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <p className="auth-card">Oturum kontrol ediliyor...</p>;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <p className="auth-card">Oturum kontrol ediliyor...</p>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function SessionBanner() {
  const { sessionMessage, clearSessionMessage } = useAuth();
  if (!sessionMessage) return null;
  return (
    <div className="session-banner" role="status">
      <span>{sessionMessage}</span>
      <button type="button" className="secondary-btn" onClick={clearSessionMessage}>Kapat</button>
    </div>
  );
}

function NavBar() {
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <header className="topbar">
      <Link to="/" className="brand">Yemek Tarifi</Link>
      <nav className="nav-links">
        <Link to="/">Ana Sayfa</Link>
        {isAuthenticated ? (
          <>
            <span className="user-badge">{user?.name}</span>
            <button type="button" className="secondary-btn" onClick={logout}>Çıkış</button>
          </>
        ) : (
          <>
            <Link to="/login">Giriş Yap</Link>
            <Link to="/register">Kayıt Ol</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <SessionBanner />
        <main className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/recipes/new" element={<ProtectedRoute><RecipeFormPage /></ProtectedRoute>} />
            <Route path="/recipes/:id" element={<RecipeDetailPage />} />
            <Route path="/recipes/:id/edit" element={<ProtectedRoute><RecipeFormPage /></ProtectedRoute>} />
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="site-footer">
          Yemek Tarifi Platformu · <a href="/images/tarifler/KAYNAKLAR.txt" target="_blank" rel="noreferrer">Fotoğraf kaynakları</a>
        </footer>
      </BrowserRouter>
    </AuthProvider>
  );
}