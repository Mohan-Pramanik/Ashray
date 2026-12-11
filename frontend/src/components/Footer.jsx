import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="on-ink relative mt-24 overflow-hidden bg-ink text-wash">
      <div className="jaali pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-6 text-wash/70">
            Ashray means shelter. We help travellers find a welcoming home and help hosts open their doors.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-wash/80 sm:flex-row sm:gap-8">
          <Link to="/stays" className="hover:text-marigold">Browse stays</Link>
          {!user && (
            <>
              <Link to="/signup?role=host" className="hover:text-marigold">Become a host</Link>
              <Link to="/login" className="hover:text-marigold">Log in</Link>
            </>
          )}
        </div>
      </div>
      <div className="relative border-t border-wash/10 py-5 text-center text-xs text-wash/55">
        © {new Date().getFullYear()} Ashray. Made with care in India.
      </div>
    </footer>
  );
}
