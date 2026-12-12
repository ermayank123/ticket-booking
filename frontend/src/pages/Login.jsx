import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { ErrorBox, Field } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(form); navigate('/'); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-extrabold">Welcome back</h1>
      <p className="text-sm text-slate-500">Log in to book your next event.</p>
      <ErrorBox message={error} />
      <Field label="Email"><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
      <Field label="Password"><input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
      <p className="text-center text-sm text-slate-500">New here? <Link className="font-semibold text-brand-600" to="/register">Create an account</Link></p>
    </form>
  );
}
