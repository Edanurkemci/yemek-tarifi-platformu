import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      clearSessionMessage();
    };
  }, [clearSessionMessage]);

  function validateForm() {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      return 'Lutfen e-posta adresinizi girin.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Gecerli bir e-posta adresi girin.';
    }
    if (!password) {
      return 'Lutfen sifrenizi girin.';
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
      await login({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Giris basarisiz.');
      if (Array.isArray(err.details)) {
        setFieldErrors(err.details.map((item) => item?.msg || item?.message || String(item)));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>Giris Yap</h2>
      {sessionMessage && <p className="info-text">{sessionMessage}</p>}
      <form onSubmit={handleSubmit} noValidate>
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
          Sifre
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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
          {submitting ? 'Giris yapiliyor...' : 'Giris Yap'}
        </button>
      </form>
      <p>Hesabin yok mu? <Link to="/register">Kayit Ol</Link></p>
    </section>
  );
}
