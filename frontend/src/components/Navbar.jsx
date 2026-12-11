import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GUEST_LINKS = [
  { to: '/stays', label: 'Stays' },
  { to: '/favourites', label: 'Favourites' },
  { to: '/bookings', label: 'Bookings' },
];
const HOST_LINKS = [
  { to: '/host/homes', label: 'My homes', end: true },
  { to: '/host/homes/new', label: 'Add a home' },
];
const PUBLIC_LINKS = [{ to: '/stays', label: 'Stays' }];

export default function Navbar() {
  const { user, isHost, isGuest, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = isHost ? HOST_LINKS : isGuest ? GUEST_LINKS : PUBLIC_LINKS;

  const handleLogout = async () => {
    await logout();
    toast('You have been logged out', 'info');
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-wash/15 text-wash' : 'text-wash/75 hover:bg-wash/10 hover:text-wash'
    }`;

  return (
    <header className="on-ink sticky top-0 z-40 bg-ink text-wash">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-wash/75">
                Hi, <span className="font-semibold text-wash">{user.firstName}</span>
                {isHost && <span className="ml-2 rounded-full bg-marigold px-2 py-0.5 text-xs font-semibold text-ink">Host</span>}
              </span>
              <button onClick={handleLogout} className="btn btn-outline !border-wash/30 !text-wash hover:!bg-wash/10">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2 text-sm font-medium text-wash/85 hover:bg-wash/10 hover:text-wash">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-wash/10 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-wash/10 px-4 pb-5 pt-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={(s) => `block ${linkClass(s)}`}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2">
            {user ? (
              <button onClick={handleLogout} className="btn btn-outline !border-wash/30 !text-wash">
                Log out ({user.firstName})
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline !border-wash/30 !text-wash">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
