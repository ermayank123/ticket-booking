import { fmtDate, fmtMoney, hasStarted, CATEGORY_STYLE } from '../utils';

export default function EventCard({ event, onBook }) {
  const started = hasStarted(event.date);
  const soldOut = event.seatsAvailable === 0;
  const label = started ? 'Event started' : soldOut ? 'Sold out' : 'Book';

  return (
    <div className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="h-2 bg-gradient-to-r from-brand-500 to-fuchsia-500" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug">{event.name}</h3>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${CATEGORY_STYLE[event.category]}`}>
            {event.category}
          </span>
        </div>
        <div className="space-y-1 text-sm text-slate-600">
          <p>📍 {event.venue}</p>
          <p>🗓️ {fmtDate(event.date)}</p>
          <p className="text-xs text-slate-400">Code: {event.eventCode}</p>
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-xl font-extrabold text-brand-700">{fmtMoney(event.price)}</p>
            <p className={`text-xs font-medium ${event.seatsAvailable <= 10 ? 'text-rose-600' : 'text-slate-500'}`}>
              {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
            </p>
          </div>
          <button className="btn-primary" disabled={started || soldOut} onClick={() => onBook(event)}>{label}</button>
        </div>
      </div>
    </div>
  );
}
