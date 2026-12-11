import { useState } from 'react';
import { Link } from 'react-router-dom';
import { House, MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useHomes } from '../context/HomesContext';
import { useToast } from '../context/ToastContext';
import HomeImage from '../components/HomeImage';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, LoadError, PageLoader } from '../components/States';
import { formatINR } from '../utils/format';

export default function HostHomes() {
  const { homes, loading, error, refresh } = useHomes();
  const { toast } = useToast();
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await api.host.remove(toDelete._id);
      await refresh();
      toast(`Deleted ${toDelete.houseName}`);
      setToDelete(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl">Your homes</h1>
          <p className="mt-3 text-muted">Edit details, swap photos or take a home off Ashray.</p>
        </div>
        <Link to="/host/homes/new" className="btn btn-primary">
          <Plus size={18} />
          Add a home
        </Link>
      </div>

      <div className="mt-10">
        {error ? (
          <LoadError message={error} onRetry={refresh} />
        ) : homes.length === 0 ? (
          <EmptyState icon={House} title="You haven’t listed a home yet" text="Add a photo, a price and a few lines about your place." actionLabel="Add your first home" actionTo="/host/homes/new" />
        ) : (
          <ul className="space-y-4">
            {homes.map((h) => (
              <li key={h._id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-chalk sm:flex-row sm:items-stretch">
                <Link to={`/stays/${h._id}`} className="sm:w-48 sm:shrink-0" aria-label={`View ${h.houseName}`}>
                  <HomeImage photo={h.photo} alt={h.houseName} className="aspect-[16/10] size-full sm:aspect-auto" />
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-2xl">{h.houseName}</h2>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                      <MapPin size={14} /> {h.location}
                    </p>
                    <p className="mt-3 flex items-center gap-4 text-sm">
                      <span className="font-semibold">{formatINR(h.price)} <span className="font-normal text-muted">per night</span></span>
                      <span className="flex items-center gap-1">
                        <Star size={14} className="fill-marigold text-marigold" />
                        {Number(h.rating).toFixed(1)}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/host/homes/${h._id}/edit`} className="btn btn-outline !py-2">
                      <Pencil size={15} /> Edit
                    </Link>
                    <button onClick={() => setToDelete(h)} className="btn btn-outline !py-2 hover:!border-danger hover:!bg-danger/10 hover:!text-danger" aria-label={`Delete ${h.houseName}`}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this home?"
        text={toDelete ? `${toDelete.houseName} will be removed from Ashray, along with its bookings and favourites. This can’t be undone.` : ''}
        confirmLabel="Delete home"
        busy={busy}
        onConfirm={remove}
        onCancel={() => !busy && setToDelete(null)}
      />
    </div>
  );
}
