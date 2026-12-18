import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { requests } from '../api/endpoints.js';
import useFetch from '../hooks/useFetch.js';
import { Alert, Field, Spinner } from '../components/ui.jsx';
import { REQUEST_FIELDS, STATUS, getStatus } from '../config/requestFields.js';

const initialValues = Object.fromEntries(
  REQUEST_FIELDS.map((f) => [f.name, f.type === 'select' ? f.options[0] : ''])
);

export default function NewRequestPage() {
  const navigate = useNavigate();
  const { data: mine, loading } = useFetch(requests.mine);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const hasPending = mine.some((r) => getStatus(r) === STATUS.PENDING);

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  function validate() {
    const found = {};
    REQUEST_FIELDS.forEach((f) => {
      const v = String(values[f.name]).trim();
      if (f.required && !v) found[f.name] = `${f.label} is required`;
      else if (f.minLength && v.length < f.minLength) found[f.name] = `Minimum ${f.minLength} characters`;
    });
    return found;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = Object.fromEntries(REQUEST_FIELDS.map((f) => [f.name, String(values[f.name]).trim()]));
    setSaving(true);
    try {
      await requests.create(payload);
      navigate('/requester', { state: { flash: 'Access request submitted. Status: Pending.' } });
    } catch (err) {
      setServerError(err.message); // includes the backend's one-pending-request message
      setSaving(false);
    }
  }

  function renderInput(f) {
    if (f.type === 'textarea') {
      return <textarea name={f.name} rows={4} value={values[f.name]} onChange={onChange} placeholder={f.placeholder} />;
    }
    if (f.type === 'select') {
      return (
        <select name={f.name} value={values[f.name]} onChange={onChange}>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    return <input name={f.name} value={values[f.name]} onChange={onChange} placeholder={f.placeholder} />;
  }

  if (loading) return <Spinner label='Checking your existing requests…' />;

  if (hasPending) {
    return (
      <div className='card empty'>
        <h2>You already have a pending request</h2>
        <p className='muted'>Only one pending access request is allowed at a time. Wait for an approver to approve or reject it.</p>
        <Link className='btn' to='/requester'>Back to my requests</Link>
      </div>
    );
  }

  return (
    <form className='card narrow' onSubmit={onSubmit} noValidate>
      <h1>New access request</h1>
      <Alert>{serverError}</Alert>
      {REQUEST_FIELDS.map((f) => (
        <Field key={f.name} label={f.label} error={errors[f.name]}>{renderInput(f)}</Field>
      ))}
      <div className='actions'>
        <button className='btn' disabled={saving}>{saving ? 'Submitting…' : 'Submit request'}</button>
        <Link className='btn btn-ghost' to='/requester'>Cancel</Link>
      </div>
    </form>
  );
}