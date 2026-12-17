import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <p className="auth-card">Oturum kontrol ediliyor...</p>;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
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
            <button type="button" onClick={logout}>Cikis</button>
          </>
        ) : (
          <>
            <Link to="/login">Giris</Link>
            <Link to="/register">Kayit</Link>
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
        <main className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
