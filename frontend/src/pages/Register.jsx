import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { ErrorBox, Field } from '../components/ui';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await register(form); navigate('/'); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-extrabold">Create your account</h1>
      <ErrorBox message={error} />
      <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
      <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
      <Field label="Password (min 6 chars)"><input className="input" type="password" minLength={6} required value={form.password} onChange={set('password')} /></Field>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      <p className="text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-brand-600" to="/login">Login</Link></p>
    </form>
  );
}
