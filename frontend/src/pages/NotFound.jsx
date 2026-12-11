import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="h-32 w-24 rounded-t-full bg-marigold" aria-hidden="true" />
      <h1 className="mt-8 font-display text-5xl">This page doesn’t exist</h1>
      <p className="mt-3 text-muted">The link may be broken or the page may have moved.</p>
      <Link to="/" className="btn btn-dark mt-8">Go to the homepage</Link>
    </div>
  );
}
