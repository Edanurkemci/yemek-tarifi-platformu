import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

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
    if (!cleanEmail) return 'Lütfen e-posta adresinizi girin.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return 'Geçerli bir e-posta adresi girin.';
    if (!password) return 'Lütfen şifrenizi girin.';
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
      setError(err.message || 'Giriş başarısız.');
      if (Array.isArray(err.details)) {
        setFieldErrors(err.details.map((item) => item?.msg || item?.message || String(item)));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>Giriş Yap</h2>
      {sessionMessage && <p className="info-text">{sessionMessage}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          E-posta
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label>
          Şifre
          <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button type="button" className="secondary-btn" onClick={() => setShowPassword((prev) => !prev)}>
          {showPassword ? 'Şifreyi Gizle' : 'Şifreyi Göster'}
        </button>
        {error && <p className="error-text">{error}</p>}
        {fieldErrors.length > 0 && (
          <ul className="error-list">
            {fieldErrors.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        )}
        <button type="submit" disabled={submitting}>{submitting ? 'Giriş yapılıyor...' : 'Giriş Yap'}</button>
      </form>
      <p>Hesabın yok mu? <Link to="/register">Kayıt Ol</Link></p>
    </section>
  );
}