import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import HomeImage from '../components/HomeImage';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, LoadError, PageLoader } from '../components/States';
import { formatDate, formatINR } from '../utils/format';

export default function Bookings() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toCancel, setToCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    api.bookings
      .list()
      .then((d) => setBookings(d.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = async () => {
    setBusy(true);
    try {
      await api.bookings.cancel(toCancel._id);
      setBookings((list) => list.filter((b) => b._id !== toCancel._id));
      toast('Booking cancelled');
      setToCancel(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">Your bookings</h1>
      <p className="mt-3 text-muted">Upcoming and past stays, in date order.</p>

      <div className="mt-10">
        {error ? (
          <LoadError message={error} onRetry={load} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No bookings yet"
            text="When you reserve a stay it will show up here."
            actionLabel="Find a stay"
            actionTo="/stays"
          />
        ) : (
          <ul className="space-y-5">
            {bookings.map((b) => (
              <li key={b._id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-chalk sm:flex-row">
                <Link to={`/stays/${b.home._id}`} className="sm:w-56 sm:shrink-0">
                  <HomeImage photo={b.home.photo} alt={b.home.houseName} className="aspect-[16/10] size-full sm:aspect-auto" />
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
                  <div>
                    <h2 className="font-display text-2xl">
                      <Link to={`/stays/${b.home._id}`} className="hover:underline">{b.home.houseName}</Link>
                    </h2>
                    <p className="mt-1 text-sm text-muted">{b.home.location}</p>
                    <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={16} className="text-peacock" />
                        {formatDate(b.checkIn)} to {formatDate(b.checkOut)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users size={16} className="text-peacock" />
                        {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-muted">
                      {b.nights} {b.nights === 1 ? 'night' : 'nights'},{' '}
                      <span className="font-semibold text-ink">{formatINR(b.totalPrice)}</span>
                    </p>
                    <button onClick={() => setToCancel(b)} className="btn btn-outline !py-2">
                      Cancel booking
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this booking?"
        text={toCancel ? `Your stay at ${toCancel.home.houseName} will be cancelled. This can’t be undone.` : ''}
        confirmLabel="Cancel booking"
        busy={busy}
        onConfirm={cancel}
        onCancel={() => !busy && setToCancel(null)}
      />
    </div>
  );
}
