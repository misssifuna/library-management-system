import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiPost } from '../lib/api.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const result = await apiPost('/auth/login', form);
      if (!result?.access_token) throw new Error('The server did not return an access token.');
      localStorage.setItem('library_access_token', result.access_token);
      localStorage.setItem('library_user', JSON.stringify(result.user || null));
      window.dispatchEvent(new Event('library-auth-changed'));
      const destination = location.state?.from;
      navigate(destination ? destination.pathname + (destination.search || '') : '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to log in. Please try again.');
    } finally { setSubmitting(false); }
  }
  return (
    <main className="auth-page page-shell">
      <section className="auth-card">
        <p className="eyebrow">WELCOME BACK</p><h1>Good to see you again.</h1>
        <p className="auth-intro">Log in to continue your library journey and book a space.</p>
        <form className="app-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary form-submit" type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="auth-switch">New to the library? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
