import { Heart } from 'lucide-react';
import { useFavourites } from '../context/FavouritesContext';
import { HomeGrid } from '../components/HomeCard';
import { EmptyState } from '../components/States';

export default function Favourites() {
  const { homes, loading } = useFavourites();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">Your favourites</h1>
      <p className="mt-3 text-muted">Homes you’ve saved to come back to.</p>

      <div className="mt-10">
        {!loading && homes.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            text="Tap the heart on any home to keep it here."
            actionLabel="Browse stays"
            actionTo="/stays"
          />
        ) : (
          <HomeGrid homes={homes} loading={loading} skeletons={3} />
        )}
      </div>
    </div>
  );
}
