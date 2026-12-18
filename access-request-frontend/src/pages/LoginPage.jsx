import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Alert, Field } from '../components/ui.jsx';
import { ROLES } from '../config/requestFields.js';

export default function LoginPage() {
  const { user, login, notice, clearNotice } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already logged in: go straight to the right dashboard
  if (user) return <Navigate to={user.role === ROLES.APPROVER ? '/approver' : '/requester'} replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    clearNotice();
    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className='auth-page'>
      <form className='card auth-card' onSubmit={onSubmit} noValidate>
        <div className='brand brand-lg'>Access<span>Portal</span></div>
        <h2>Log in</h2>
        {location.state?.notice && <Alert type='success'>{location.state.notice}</Alert>}
        {notice && <Alert type='info'>{notice}</Alert>}
        <Alert>{error}</Alert>
        <Field label='Email'>
          <input name='email' type='email' value={form.email} onChange={onChange} autoComplete='username' />
        </Field>
        <Field label='Password'>
          <input name='password' type='password' value={form.password} onChange={onChange} autoComplete='current-password' />
        </Field>
        <button className='btn btn-block' disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className='muted small center'>New requester? <Link to='/register'>Create an account</Link></p>
      </form>
    </div>
  );
}