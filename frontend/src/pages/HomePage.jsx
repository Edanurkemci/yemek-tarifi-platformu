import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user, isAuthenticated, loading, logout } = useAuth();

  return (
    <section className="home-card">
      <h2>Yemek Tarifi Platformu</h2>
      {loading ? (
        <p>Oturum durumu kontrol ediliyor...</p>
      ) : isAuthenticated ? (
        <div>
          <p>Hos geldin, <strong>{user?.name}</strong> ({user?.role})</p>
          <button type="button" onClick={logout}>Cikis Yap</button>
        </div>
      ) : (
        <div>
          <p>Tarif olusturmak ve yorum birakmak icin giris yapabilir veya kayit olabilirsin.</p>
          <div className="actions-row">
            <Link to="/login">Giris Yap</Link>
            <Link to="/register">Kayit Ol</Link>
          </div>
        </div>
      )}
    </section>
  );
}
