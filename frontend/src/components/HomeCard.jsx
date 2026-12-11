import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import HomeImage from './HomeImage';
import { useAuth } from '../context/AuthContext';
import { useFavourites } from '../context/FavouritesContext';
import { formatINR } from '../utils/format';

export default function HomeCard({ home }) {
  const { user, isGuest } = useAuth();
  const { isFav, toggle } = useFavourites();
  const navigate = useNavigate();
  const location = useLocation();

  const saved = isFav(home._id);
  const showHeart = !user || isGuest;

  const onHeart = () => {
    if (!user) {
      navigate('/login', {
        state: { from: location.pathname + location.search, message: 'Log in to save homes to your favourites' },
      });
      return;
    }
    toggle(home);
  };

  return (
    <article className="group relative">
      <div className="relative overflow-hidden rounded-2xl bg-line">
        <Link to={`/stays/${home._id}`} aria-label={`View ${home.houseName}`}>
          <HomeImage
            photo={home.photo}
            alt={home.houseName}
            className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        {showHeart && (
          <button
            onClick={onHeart}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${home.houseName} from favourites` : `Save ${home.houseName} to favourites`}
            className="absolute right-3 top-3 grid size-10 cursor-pointer place-items-center rounded-full bg-chalk/95 text-ink shadow-sm transition-colors hover:bg-white"
          >
            <Heart size={19} className={saved ? 'fill-hibiscus text-hibiscus' : ''} />
          </button>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold">
            <Link to={`/stays/${home._id}`} className="hover:underline">
              {home.houseName}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted">
            <MapPin size={14} className="shrink-0" />
            {home.location}
          </p>
        </div>
        <p className="flex shrink-0 items-center gap-1 text-sm font-medium">
          <Star size={14} className="fill-marigold text-marigold" />
          {Number(home.rating).toFixed(1)}
        </p>
      </div>
      <p className="mt-1.5 text-sm">
        <span className="font-semibold">{formatINR(home.price)}</span>
        <span className="text-muted"> per night</span>
      </p>
    </article>
  );
}

export function HomeCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] rounded-2xl bg-line" />
      <div className="mt-3 h-4 w-2/3 rounded bg-line" />
      <div className="mt-2 h-3 w-1/3 rounded bg-line" />
      <div className="mt-3 h-3 w-1/4 rounded bg-line" />
    </div>
  );
}

export function HomeGrid({ homes, loading, skeletons = 6 }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {loading
        ? Array.from({ length: skeletons }).map((_, i) => <HomeCardSkeleton key={i} />)
        : homes.map((h) => <HomeCard key={h._id} home={h} />)}
    </div>
  );
}
