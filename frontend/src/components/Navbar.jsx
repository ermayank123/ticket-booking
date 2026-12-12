import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white/20 text-white' : 'text-indigo-100 hover:text-white'}`;

  return (
    <header className="bg-gradient-to-r from-brand-700 via-brand-600 to-fuchsia-600 shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-white">🎟️ TicketHub</Link>
        <nav className="flex flex-wrap items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" end className={link}>Events</NavLink>
              <NavLink to="/bookings" className={link}>My Bookings</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
              <span className="mx-2 hidden text-sm text-indigo-100 sm:inline">Hi, {user.name}</span>
              <button className="btn bg-white/15 text-white hover:bg-white/25" onClick={() => { logout(); navigate('/login'); }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>Login</NavLink>
              <NavLink to="/register" className={link}>Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
