import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, ImagePlus } from 'lucide-react';
import { api, assetUrl } from '../api/client';
import { useHomes } from '../context/HomesContext';
import { useToast } from '../context/ToastContext';
import { ErrorList, LoadError, PageLoader } from '../components/States';

const EMPTY = { houseName: '', price: '', location: '', rating: '', description: '' };

export default function HostHomeForm() {
  const { homeId } = useParams();
  const editing = Boolean(homeId);
  const navigate = useNavigate();
  const { refresh } = useHomes();
  const { toast } = useToast();

  const [form, setForm] = useState(EMPTY);
  const [existing, setExisting] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [rules, setRules] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const photoInput = useRef(null);

  useEffect(() => {
    if (!editing) return;
    api.homes
      .get(homeId)
      .then(({ home }) => {
        setExisting(home);
        setForm({
          houseName: home.houseName,
          price: String(home.price),
          location: home.location,
          rating: String(home.rating),
          description: home.description || '',
        });
      })
      .catch((err) => setLoadError(err.status === 404 ? 'This home no longer exists.' : err.message))
      .finally(() => setLoading(false));
  }, [editing, homeId]);

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (photo) data.append('photo', photo);
    if (rules) data.append('rulesPDF', rules);

    try {
      if (editing) await api.host.update(homeId, data);
      else await api.host.create(data);
      await refresh();
      toast(editing ? 'Home updated' : 'Home added to Ashray');
      navigate('/host/homes');
    } catch (err) {
      setErrors(err.errors);
      setBusy(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) return <PageLoader />;
  if (loadError)
    return (
      <div className="px-4 py-20">
        <LoadError message={loadError} />
      </div>
    );

  const currentPhoto = preview || (existing?.photo ? assetUrl(existing.photo) : '');

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link to="/host/homes" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Your homes
      </Link>
      <h1 className="mt-5 font-display text-4xl sm:text-5xl">{editing ? 'Edit your home' : 'Add a home'}</h1>
      <p className="mt-3 text-muted">
        {editing ? 'Update the details guests see on your listing.' : 'Tell guests what makes your place worth a stay.'}
      </p>

      <form onSubmit={submit} className="mt-10 space-y-6 rounded-3xl border border-line bg-chalk p-6 sm:p-9" noValidate>
        <ErrorList errors={errors} />

        <div>
          <label htmlFor="houseName" className="label">Home name</label>
          <input id="houseName" value={form.houseName} onChange={set('houseName')} placeholder="Courtyard house near the river" className="field" required />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label htmlFor="price" className="label">Price per night (₹)</label>
            <input id="price" type="number" min="1" inputMode="numeric" value={form.price} onChange={set('price')} placeholder="3500" className="field" required />
          </div>
          <div className="sm:col-span-1">
            <label htmlFor="rating" className="label">Rating (0 to 5)</label>
            <input id="rating" type="number" min="0" max="5" step="0.1" inputMode="decimal" value={form.rating} onChange={set('rating')} placeholder="4.5" className="field" required />
          </div>
          <div className="sm:col-span-1">
            <label htmlFor="location" className="label">Location</label>
            <input id="location" value={form.location} onChange={set('location')} placeholder="Kolkata" className="field" required />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" rows={5} value={form.description} onChange={set('description')} placeholder="Describe the rooms, the neighbourhood and what guests will love." className="field resize-y" />
        </div>

        <div>
          <span className="label">Photo {editing ? '(leave empty to keep the current one)' : ''}</span>
          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            className="group relative grid w-full cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-ink/30 bg-wash transition-colors hover:border-ink"
          >
            {currentPhoto ? (
              <img src={currentPhoto} alt="Selected home" className="aspect-[16/9] w-full object-cover" />
            ) : (
              <span className="flex aspect-[16/7] flex-col items-center justify-center gap-2 text-sm text-muted">
                <ImagePlus size={28} className="text-peacock" />
                Choose a JPG or PNG photo
              </span>
            )}
            {currentPhoto && (
              <span className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-wash">Change photo</span>
            )}
          </button>
          <input ref={photoInput} id="photo" type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(e) => setPhoto(e.target.files?.[0] || null)} aria-label="Home photo" />
        </div>

        <div>
          <label htmlFor="rulesPDF" className="label">House rules (PDF, optional)</label>
          <label htmlFor="rulesPDF" className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-wash px-4 py-3 text-sm hover:border-ink/40">
            <FileText size={18} className="text-peacock" />
            <span className="truncate">{rules ? rules.name : existing?.rulesPDF ? 'A rules file is attached. Choose another to replace it.' : 'Choose a PDF'}</span>
          </label>
          <input id="rulesPDF" type="file" accept="application/pdf" className="sr-only" onChange={(e) => setRules(e.target.files?.[0] || null)} />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link to="/host/homes" className="btn btn-outline">Cancel</Link>
          <button type="submit" disabled={busy} className="btn btn-dark !px-8">
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add home'}
          </button>
        </div>
      </form>
    </div>
  );
}
