import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { fmtDate, fmtMoney, hasStarted } from '../utils';
import { ErrorBox, Spinner } from '../components/ui';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setBookings(await api.myBookings()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setError('');
    try { await api.cancel(id); await load(); } catch (e) { setError(e.message); }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">My bookings</h1>
      <ErrorBox message={error} />
      {bookings.length === 0 && <div className="card p-12 text-center text-slate-500">You haven't booked anything yet.</div>}
      <div className="space-y-4">
        {bookings.map((b) => {
          const ev = b.event;
          const canCancel = b.status === 'confirmed' && ev && !hasStarted(ev.date);
          return (
            <div key={b._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="space-y-1">
                <h3 className="text-lg font-bold">{ev ? ev.name : 'Event removed'}</h3>
                {ev && <p className="text-sm text-slate-500">📍 {ev.venue} · 🗓️ {fmtDate(ev.date)}</p>}
                <p className="text-sm text-slate-600">{b.tickets} ticket(s) · <strong>{fmtMoney(b.totalPrice)}</strong></p>
                <p className="text-xs text-slate-400">Booked on {fmtDate(b.bookedAt)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                  {b.status}
                </span>
                {canCancel && <button className="btn-danger" onClick={() => cancel(b._id)}>Cancel</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
