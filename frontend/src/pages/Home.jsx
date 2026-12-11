import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useHomes } from '../context/HomesContext';
import { useAuth } from '../context/AuthContext';
import { HomeGrid } from '../components/HomeCard';
import HomeImage from '../components/HomeImage';
import { LoadError } from '../components/States';

const ARCHES = [
  { height: 'h-[17rem] sm:h-[21rem]', delay: '0.15s' },
  { height: 'h-[22rem] sm:h-[28rem]', delay: '0s' },
  { height: 'h-[15rem] sm:h-[18rem]', delay: '0.3s' },
];

function HeroArches({ homes }) {
  return (
    <div className="flex items-end justify-center gap-3 sm:gap-4" aria-hidden={homes.length === 0}>
      {ARCHES.map((a, i) => {
        const home = homes[i];
        return (
          <div
            key={i}
            className={`arch-rise relative w-[30%] max-w-[13rem] overflow-hidden rounded-t-full bg-peacock ${a.height}`}
            style={{ animationDelay: a.delay }}
          >
            {home ? (
              <Link to={`/stays/${home._id}`} className="block size-full" aria-label={`View ${home.houseName}`}>
                <HomeImage photo={home.photo} alt={home.houseName} className="size-full" />
              </Link>
            ) : (
              <div className="jaali absolute inset-0 opacity-30" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const { homes, loading, error, refresh } = useHomes();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/stays?q=${encodeURIComponent(query.trim())}` : '/stays');
  };

  const featured = [...homes].reverse().slice(0, 8);

  return (
    <>
      <section className="on-ink relative overflow-hidden bg-ink text-wash">
        <div className="jaali pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-4 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:pt-20">
          <div className="pb-12 lg:col-span-6 lg:pb-24">
            <h1 className="font-display text-balance text-5xl leading-[1.05] sm:text-6xl xl:text-7xl">
              Come in, <br className="hidden sm:block" />
              stay a while.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-wash/75">
              Ashray means shelter. Find homes from hosts across India, save the ones you love and book in a few taps.
            </p>

            <form
              onSubmit={onSearch}
              className="mt-9 flex max-w-xl flex-col gap-2 rounded-3xl bg-chalk p-2 text-ink shadow-2xl sm:flex-row sm:items-center sm:rounded-full"
              role="search"
            >
              <label className="flex flex-1 items-center gap-3 px-4 py-2">
                <MapPin size={20} className="shrink-0 text-peacock" />
                <span className="sr-only">Where are you going?</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Where are you going? Try Kolkata"
                  className="w-full bg-transparent text-base outline-none placeholder:text-muted/70"
                />
              </label>
              <button type="submit" className="btn btn-dark !py-3.5 sm:!px-7">
                <Search size={18} />
                Search stays
              </button>
            </form>
          </div>

          <div className="lg:col-span-6">
            <HeroArches homes={[...homes].reverse().slice(0, 3)} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">Stays to explore</h2>
            <p className="mt-2 text-muted">The newest homes our hosts have opened up.</p>
          </div>
          <Link to="/stays" className="btn btn-outline hidden sm:inline-flex">
            See all stays
            <ArrowRight size={16} />
          </Link>
        </div>

        {error ? (
          <LoadError message={error} onRetry={refresh} />
        ) : !loading && featured.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/25 px-6 py-14 text-center">
            <h3 className="font-display text-2xl">No homes listed yet</h3>
            <p className="mt-2 text-sm text-muted">Hosts can add the first one in a minute.</p>
          </div>
        ) : (
          <HomeGrid homes={featured} loading={loading} skeletons={4} />
        )}

        <Link to="/stays" className="btn btn-outline mt-8 w-full sm:hidden">
          See all stays
        </Link>
      </section>

      {!user && (
        <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="on-ink relative overflow-hidden rounded-[2rem] bg-peacock px-6 py-12 text-wash sm:px-12 sm:py-16">
            <div className="jaali pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl">Have a room, a flat or a whole house to share?</h2>
                <p className="mt-4 leading-7 text-wash/80">
                  List it on Ashray with a photo, a price and your house rules. Guests will find it right away.
                </p>
              </div>
              <Link to="/signup?role=host" className="btn btn-primary !px-7 !py-3.5 self-start md:self-auto">
                Become a host
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
