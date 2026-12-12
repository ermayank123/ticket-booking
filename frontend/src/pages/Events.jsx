import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import EventCard from '../components/EventCard';
import BookModal from '../components/BookModal';
import { ErrorBox, Spinner, SuccessBox } from '../components/ui';

const empty = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

export default function Events() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [booking, setBooking] = useState(null);

  const load = useCallback(async (f) => {
    setLoading(true); setError('');
    try {
      const params = {};
      Object.entries(f).forEach(([k, v]) => {
        if (v === '') return;
        params[k] = k === 'from' || k === 'to' ? new Date(k === 'to' ? `${v}T23:59:59` : v).toISOString() : v;
      });
      setEvents(Object.keys(params).length ? await api.search(params) : await api.events());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(empty); }, [load]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const apply = (e) => { e.preventDefault(); load(filters); };
  const reset = () => { setFilters(empty); load(empty); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Upcoming events</h1>
        <p className="text-slate-500">Find something great and grab your tickets.</p>
      </div>

      <form onSubmit={apply} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder="Event name" value={filters.name} onChange={set('name')} />
        <input className="input" placeholder="Venue" value={filters.venue} onChange={set('venue')} />
        <select className="input" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {['concert', 'conference', 'sports', 'theatre'].map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
        </select>
        <div className="flex gap-2">
          <input className="input" type="number" min="0" placeholder="Min ₹" value={filters.minPrice} onChange={set('minPrice')} />
          <input className="input" type="number" min="0" placeholder="Max ₹" value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-500">From <input className="input" type="date" value={filters.from} onChange={set('from')} /></label>
        <label className="flex items-center gap-2 text-xs text-slate-500">To <input className="input" type="date" value={filters.to} onChange={set('to')} /></label>
        <div className="flex gap-2 sm:col-span-2 lg:justify-end">
          <button type="button" className="btn-ghost" onClick={reset}>Reset</button>
          <button className="btn-primary">Search</button>
        </div>
      </form>

      <ErrorBox message={error} />
      <SuccessBox message={success} />

      {loading ? <Spinner /> : events.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">No events match your search.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => <EventCard key={ev._id} event={ev} onBook={setBooking} />)}
        </div>
      )}

      {booking && (
        <BookModal
          event={booking}
          onClose={() => setBooking(null)}
          onBooked={() => { setBooking(null); setSuccess('Booking confirmed! See it under My Bookings.'); load(filters); }}
        />
      )}
    </div>
  );
}
