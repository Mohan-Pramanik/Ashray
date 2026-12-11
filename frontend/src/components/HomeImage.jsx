import { useState } from 'react';
import { House } from 'lucide-react';
import { assetUrl } from '../api/client';

export default function HomeImage({ photo, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!photo || failed) {
    return (
      <div className={`jaali relative grid place-items-center bg-peacock text-wash/80 ${className}`} role="img" aria-label={alt}>
        <House size={28} />
      </div>
    );
  }
  return (
    <img
      src={assetUrl(photo)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
