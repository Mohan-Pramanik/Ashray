import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-label="Loading">
      <div className="size-9 animate-spin rounded-full border-[3px] border-line border-t-ink" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, actionLabel, actionTo, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-ink/25 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-5 grid size-16 place-items-center rounded-t-full rounded-b-lg bg-marigold/25 text-ink">
          <Icon size={26} />
        </div>
      )}
      <h2 className="font-display text-2xl">{title}</h2>
      {text && <p className="mt-2 text-sm leading-6 text-muted">{text}</p>}
      {actionTo && (
        <Link to={actionTo} className="btn btn-dark mt-6">
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  );
}

export function ErrorList({ errors }) {
  if (!errors || errors.length === 0) return null;
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      <ul className="space-y-1">
        {errors.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

export function LoadError({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-danger/30 bg-danger/10 p-8 text-center">
      <h2 className="font-display text-2xl text-danger">We couldn’t load this</h2>
      <p className="mt-2 text-sm text-danger/90">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-dark mt-5">
          Try again
        </button>
      )}
    </div>
  );
}
