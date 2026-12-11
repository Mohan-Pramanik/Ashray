import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX, X } from 'lucide-react';
import { useHomes } from '../context/HomesContext';
import { HomeGrid } from '../components/HomeCard';
import { EmptyState, LoadError } from '../components/States';

const SORTS = {
  recommended: { label: 'Recommended', fn: null },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating },
};

export default function Stays() {
  const { homes, loading, error, refresh } = useHomes();
  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';
  const max = params.get('max') || '';
  const sort = params.get('sort') && SORTS[params.get('sort')] ? params.get('sort') : 'recommended';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = homes.filter((h) => {
      const matchesText =
        !term || h.houseName.toLowerCase().includes(term) || h.location.toLowerCase().includes(term);
      const matchesPrice = !max || h.price <= Number(max);
      return matchesText && matchesPrice;
    });
    const fn = SORTS[sort].fn;
    if (fn) list = [...list].sort(fn);
    return list;
  }, [homes, q, max, sort]);

  const filtered = Boolean(q || max);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">All stays</h1>
      <p className="mt-3 max-w-xl text-muted">Search by home name or city, set a budget and sort the way you like.</p>

      <div className="mt-8 grid gap-3 rounded-3xl border border-line bg-chalk p-3 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_13rem_auto]">
        <label className="relative">
          <span className="sr-only">Search by name or location</span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Search by name or city"
            className="field !pl-11"
          />
        </label>
        <label>
          <span className="sr-only">Maximum price per night</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={max}
            onChange={(e) => update('max', e.target.value)}
            placeholder="Max ₹ per night"
            className="field"
          />
        </label>
        <label>
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => update('sort', e.target.value === 'recommended' ? '' : e.target.value)} className="field">
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {filtered && (
          <button onClick={() => setParams({}, { replace: true })} className="btn btn-outline">
            <X size={16} />
            Clear filters
          </button>
        )}
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {loading ? 'Loading stays…' : `${results.length} ${results.length === 1 ? 'stay' : 'stays'} ${filtered ? 'match your search' : 'available'}`}
      </p>

      <div className="mt-6">
        {error ? (
          <LoadError message={error} onRetry={refresh} />
        ) : !loading && results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={filtered ? 'No stays match that search' : 'No homes listed yet'}
            text={filtered ? 'Try a different city or raise your maximum price.' : 'Check back soon. Hosts are adding homes all the time.'}
          />
        ) : (
          <HomeGrid homes={results} loading={loading} />
        )}
      </div>
    </div>
  );
}
