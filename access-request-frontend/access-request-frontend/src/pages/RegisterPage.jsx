import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Alert, Field } from '../components/ui.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to='/' replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function validate() {
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) found.email = 'Enter a valid email';
    if (form.password.length < 8) found.password = 'Minimum 8 characters';
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match';
    return found;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/login', { replace: true, state: { notice: 'Registration successful. Please log in.' } });
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className='auth-page'>
      <form className='card auth-card' onSubmit={onSubmit} noValidate>
        <div className='brand brand-lg'>Access<span>Portal</span></div>
        <h2>Create a requester account</h2>
        <Alert>{serverError}</Alert>
        <Field label='Full name' error={errors.name}>
          <input name='name' value={form.name} onChange={onChange} />
        </Field>
        <Field label='Email' error={errors.email}>
          <input name='email' type='email' value={form.email} onChange={onChange} />
        </Field>
        <Field label='Password' error={errors.password}>
          <input name='password' type='password' value={form.password} onChange={onChange} autoComplete='new-password' />
        </Field>
        <Field label='Confirm password' error={errors.confirm}>
          <input name='confirm' type='password' value={form.confirm} onChange={onChange} autoComplete='new-password' />
        </Field>
        <button className='btn btn-block' disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p className='muted small center'>Already registered? <Link to='/login'>Log in</Link></p>
      </form>
    </div>
  );
}