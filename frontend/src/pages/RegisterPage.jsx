import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  function validateForm() {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) {
      return 'Ad soyad en az 2 karakter olmalidir.';
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Gecerli bir e-posta adresi girin.';
    }
    if (password.length < 6) {
      return 'Sifre en az 6 karakter olmalidir.';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors([]);
    clearSessionMessage();

    const validationMsg = validateForm();
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Kayit basarisiz.');
      if (Array.isArray(err.details)) {
        setFieldErrors(err.details.map((item) => item?.msg || item?.message || String(item)));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>Kayit Ol</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Ad Soyad
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label>
          E-posta
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Sifre (en az 6 karakter)
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            minLength={6}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </label>
        <button
          type="button"
          className="secondary-btn"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? 'Sifreyi Gizle' : 'Sifreyi Goster'}
        </button>
        {error && <p className="error-text">{error}</p>}
        {fieldErrors.length > 0 && (
          <ul className="error-list">
            {fieldErrors.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Kaydediliyor...' : 'Kayit Ol'}
        </button>
      </form>
      <p>Zaten hesabin var mi? <Link to="/login">Giris Yap</Link></p>
    </section>
  );
}
