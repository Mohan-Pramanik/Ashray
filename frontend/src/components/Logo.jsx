import { Link } from 'react-router-dom';

export function ArchMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M5 28V15a11 11 0 0 1 22 0v13z" fill="#f2a71b" />
      <path d="M11 28v-9a5 5 0 0 1 10 0v9z" fill="currentColor" className="text-ink" />
    </svg>
  );
}

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Ashray home">
      <ArchMark />
      <span className="font-display text-2xl leading-none tracking-tight">Ashray</span>
    </Link>
  );
}
