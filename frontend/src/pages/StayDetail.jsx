import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Heart, MapPin, Star } from 'lucide-react';
import { api, rulesUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useFavourites } from '../context/FavouritesContext';
import { useToast } from '../context/ToastContext';
import HomeImage from '../components/HomeImage';
import { ErrorList, LoadError, PageLoader } from '../components/States';
import { formatINR, nightsBetween, todayISO } from '../utils/format';

function ReservationCard({ home }) {
  const { user, isGuest, isHost } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const nights = nightsBetween(checkIn, checkOut);
  const total = nights * home.price;

  const reserve = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: location.pathname, message: 'Log in to reserve this stay' } });
      return;
    }
    setErrors([]);
    setBusy(true);
    try {
      await api.bookings.create({ homeId: home._id, checkIn, checkOut, guests });
      toast(`Reserved ${home.houseName} for ${nights} ${nights === 1 ? 'night' : 'nights'}`);
      navigate('/bookings');
    } catch (err) {
      setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  };

  if (isHost) {
    return (
      <div className="rounded-3xl border border-line bg-chalk p-6 text-sm leading-6 text-muted">
        You’re logged in as a host. Log in with a guest account to reserve stays.
      </div>
    );
  }

  return (
    <form onSubmit={reserve} className="rounded-3xl border border-line bg-chalk p-6 shadow-sm">
      <p>
        <span className="font-display text-3xl">{formatINR(home.price)}</span>
        <span className="text-muted"> per night</span>
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <label>
          <span className="label">Check-in</span>
          <input type="date" required min={todayISO()} value={checkIn} onChange={(e) => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(''); }} className="field" />
        </label>
        <label>
          <span className="label">Check-out</span>
          <input type="date" required min={checkIn || todayISO()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="field" />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="label">Guests</span>
        <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="field">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'guest' : 'guests'}
            </option>
          ))}
        </select>
      </label>

      {nights > 0 && (
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">
              {formatINR(home.price)} × {nights} {nights === 1 ? 'night' : 'nights'}
            </dt>
            <dd>{formatINR(total)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatINR(total)}</dd>
          </div>
        </dl>
      )}

      <div className="mt-4">
        <ErrorList errors={errors} />
      </div>

      <button
        type={user ? 'submit' : 'button'}
        onClick={user ? undefined : reserve}
        disabled={busy || (user && isGuest && nights < 1)}
        className="btn btn-dark mt-4 w-full !py-3.5"
      >
        {busy ? 'Reserving…' : user ? 'Reserve this stay' : 'Log in to reserve'}
      </button>
      {user && <p className="mt-3 text-center text-xs text-muted">You won’t be charged yet.</p>}
    </form>
  );
}

export default function StayDetail() {
  const { homeId } = useParams();
  const { user, isGuest } = useAuth();
  const { isFav, toggle } = useFavourites();
  const navigate = useNavigate();
  const location = useLocation();

  const [home, setHome] = useState(null);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');
    api.homes
      .get(homeId)
      .then((d) => setHome(d.home))
      .catch((err) => (err.status === 404 ? setNotFound(true) : setError(err.message)))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeId]);

  if (loading) return <PageLoader />;
  if (notFound)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl">This home is no longer listed</h1>
        <p className="mt-3 text-muted">The host may have removed it. Browse other stays instead.</p>
        <Link to="/stays" className="btn btn-dark mt-6">Browse stays</Link>
      </div>
    );
  if (error) return <div className="px-4 py-20"><LoadError message={error} onRetry={load} /></div>;

  const saved = isFav(home._id);
  const onHeart = () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname, message: 'Log in to save homes to your favourites' } });
      return;
    }
    toggle(home);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/stays" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> All stays
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div>
          <div className="overflow-hidden rounded-t-[999px] rounded-b-3xl bg-line">
            <HomeImage photo={home.photo} alt={home.houseName} className="aspect-[4/5] w-full sm:aspect-[5/5]" />
          </div>
        </div>

        <div className="lg:pt-6">
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">{home.houseName}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="flex items-center gap-1.5 text-muted">
              <MapPin size={16} /> {home.location}
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Star size={16} className="fill-marigold text-marigold" />
              {Number(home.rating).toFixed(1)} out of 5
            </span>
            {(!user || isGuest) && (
              <button onClick={onHeart} aria-pressed={saved} className="flex cursor-pointer items-center gap-1.5 font-medium hover:text-hibiscus">
                <Heart size={16} className={saved ? 'fill-hibiscus text-hibiscus' : ''} />
                {saved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>

          <section className="mt-8">
            <h2 className="text-lg font-semibold">About this home</h2>
            <p className="mt-2 max-w-prose whitespace-pre-line leading-7 text-muted">
              {home.description?.trim() || 'The host hasn’t added a description yet.'}
            </p>
          </section>

          {home.rulesPDF && (
            <a
              href={rulesUrl(home.rulesPDF)}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-line bg-chalk px-4 py-3 text-sm font-medium hover:border-ink"
            >
              <FileText size={20} className="text-peacock" />
              Read the house rules (PDF)
            </a>
          )}

          <div className="mt-8 lg:sticky lg:top-24">
            <ReservationCard home={home} />
          </div>
        </div>
      </div>
    </div>
  );
}
