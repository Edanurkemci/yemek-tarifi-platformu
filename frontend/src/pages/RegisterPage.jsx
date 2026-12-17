import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Kayit basarisiz.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>Kayit Ol</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Ad Soyad
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          E-posta
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Sifre (en az 6 karakter)
          <input type="password" value={password} minLength={6} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Kaydediliyor...' : 'Kayit Ol'}
        </button>
      </form>
      <p>Zaten hesabin var mi? <Link to="/login">Giris Yap</Link></p>
    </section>
  );
}
