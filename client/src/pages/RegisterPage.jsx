import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiPost } from '../lib/api.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const result = await apiPost('/auth/register', form);
      if (!result?.access_token) throw new Error('The server did not return an access token.');
      localStorage.setItem('library_access_token', result.access_token);
      localStorage.setItem('library_user', JSON.stringify(result.user || null));
      window.dispatchEvent(new Event('library-auth-changed'));
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account. Please try again.');
    } finally { setSubmitting(false); }
  }
  return (
    <main className="auth-page page-shell">
      <section className="auth-card">
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h1>Make yourself at home.</h1>
        <p className="auth-intro">Create a patron account to keep your reading list close and access library bookings.</p>
        <form className="app-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" name="name" type="text" autoComplete="name" minLength="2" maxLength="100" value={form.name} onChange={handleChange} required />
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
          <label htmlFor="register-password">Password</label>
          <input id="register-password" name="password" type="password" autoComplete="new-password" minLength="8" maxLength="72" value={form.password} onChange={handleChange} required />
          <p className="form-hint">Use at least 8 characters.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary form-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  );
}
