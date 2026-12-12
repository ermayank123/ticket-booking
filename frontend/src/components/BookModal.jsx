import { useState } from 'react';
import { api } from '../api';
import { fmtMoney, fmtDate } from '../utils';
import { ErrorBox } from './ui';

export default function BookModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable;

  const submit = async () => {
    setBusy(true); setError('');
    try {
      await api.book(event._id, tickets);
      onBooked();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className="card w-full max-w-md space-y-4 p-6" onClick={(e) => e.stopPropagation()}>
        <div>
          <h3 className="text-lg font-bold">{event.name}</h3>
          <p className="text-sm text-slate-500">{event.venue} · {fmtDate(event.date)}</p>
        </div>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Number of tickets (max {event.seatsAvailable})</span>
          <input
            type="number" min={1} max={event.seatsAvailable} step={1} className="input"
            value={Number.isNaN(tickets) ? '' : tickets}
            onChange={(e) => setTickets(e.target.value === '' ? NaN : Number(e.target.value))}
          />
        </label>
        <div className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-sm">
          <span>Total</span>
          <span className="text-base font-bold">{valid ? fmtMoney(tickets * event.price) : '—'}</span>
        </div>
        {!valid && <p className="text-xs text-rose-600">Enter a whole number between 1 and {event.seatsAvailable}.</p>}
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>Close</button>
          <button className="btn-primary" disabled={!valid || busy} onClick={submit}>
            {busy ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
