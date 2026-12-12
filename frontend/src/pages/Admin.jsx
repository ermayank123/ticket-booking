import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { fmtDate, fmtMoney, toLocalInput } from '../utils';
import { ErrorBox, Field, Spinner, SuccessBox } from '../components/ui';

const blank = { eventCode: '', name: '', venue: '', category: 'concert', date: '', price: '', seatsAvailable: '' };

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const load = useCallback(async () => {
    try { setEvents(await api.events(true)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOk('');
    const body = { ...form, date: new Date(form.date).toISOString(), price: Number(form.price), seatsAvailable: Number(form.seatsAvailable) };
    try {
      if (editingId) await api.updateEvent(editingId, body); else await api.createEvent(body);
      setOk(editingId ? 'Event updated.' : 'Event created.');
      setForm(blank); setEditingId(null);
      await load();
    } catch (err) { setError(err.message); }
  };

  const edit = (ev) => {
    setEditingId(ev._id);
    setForm({ eventCode: ev.eventCode, name: ev.name, venue: ev.venue, category: ev.category, date: toLocalInput(ev.date), price: ev.price, seatsAvailable: ev.seatsAvailable });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (ev) => {
    if (!window.confirm(`Delete "${ev.name}"?`)) return;
    setError(''); setOk('');
    try { await api.deleteEvent(ev._id); setOk('Event deleted.'); await load(); } catch (e) { setError(e.message); }
  };

  const addSeats = async (ev) => {
    const input = window.prompt(`How many seats to add to "${ev.name}"?`, '10');
    if (input === null) return;
    setError(''); setOk('');
    try { await api.addSeats(ev._id, Number(input)); setOk('Seats added.'); await load(); } catch (e) { setError(e.message); }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Admin · Manage events</h1>

      <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="text-lg font-bold sm:col-span-2 lg:col-span-3">{editingId ? 'Edit event' : 'Add a new event'}</h2>
        <Field label="Event code"><input className="input" required value={form.eventCode} onChange={set('eventCode')} /></Field>
        <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
        <Field label="Venue"><input className="input" required value={form.venue} onChange={set('venue')} /></Field>
        <Field label="Category">
          <select className="input" value={form.category} onChange={set('category')}>
            {['concert', 'conference', 'sports', 'theatre'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Date & time"><input className="input" type="datetime-local" required value={form.date} onChange={set('date')} /></Field>
        <Field label="Ticket price (₹)"><input className="input" type="number" min="0" step="0.01" required value={form.price} onChange={set('price')} /></Field>
        <Field label="Seats available"><input className="input" type="number" min="0" step="1" required value={form.seatsAvailable} onChange={set('seatsAvailable')} /></Field>
        <div className="flex items-end gap-2 sm:col-span-2">
          <button className="btn-primary">{editingId ? 'Save changes' : 'Create event'}</button>
          {editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel edit</button>}
        </div>
        <div className="space-y-2 sm:col-span-2 lg:col-span-3"><ErrorBox message={error} /><SuccessBox message={ok} /></div>
      </form>

      {loading ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
              <tr>{['Code', 'Event', 'When', 'Price', 'Seats', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-mono text-xs">{ev.eventCode}</td>
                  <td className="px-4 py-3"><div className="font-semibold">{ev.name}</div><div className="text-xs text-slate-500">{ev.venue} · {ev.category}</div></td>
                  <td className="px-4 py-3">{fmtDate(ev.date)}{new Date(ev.date) <= new Date() && <span className="ml-2 rounded bg-slate-200 px-1.5 text-xs">past</span>}</td>
                  <td className="px-4 py-3">{fmtMoney(ev.price)}</td>
                  <td className="px-4 py-3">{ev.seatsAvailable}</td>
                  <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                    <button className="btn-ghost !px-3 !py-1" onClick={() => addSeats(ev)}>+ Seats</button>
                    <button className="btn-ghost !px-3 !py-1" onClick={() => edit(ev)}>Edit</button>
                    <button className="btn-danger !px-3 !py-1" onClick={() => remove(ev)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
