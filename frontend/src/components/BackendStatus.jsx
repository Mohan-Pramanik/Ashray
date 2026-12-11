import { useCallback, useEffect, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { api } from '../api/client';

// Shows a clear message when the website cannot talk to the Ashray backend,
// instead of login/signup just "not working".
export default function BackendStatus() {
  const [ok, setOk] = useState(true);

  const check = useCallback(() => {
    api
      .health()
      .then(setOk)
      .catch(() => setOk(false));
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  if (ok) return null;
  return (
    <div role="alert" className="bg-danger px-4 py-3 text-center text-sm text-white">
      <TriangleAlert size={16} className="mr-2 inline -translate-y-px" />
      The website can’t reach the Ashray backend on port 3004. Run <code className="rounded bg-white/20 px-1.5 py-0.5">npm run dev</code> from the project folder and stop the old EJS project if it is still running.{' '}
      <button onClick={check} className="cursor-pointer font-semibold underline underline-offset-2">
        Check again
      </button>
    </div>
  );
}
