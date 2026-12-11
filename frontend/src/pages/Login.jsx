import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import { ErrorList } from '../components/States';

export default function Login() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const from = location.state?.from;
  const message = location.state?.message;

  if (user) return <Navigate to={user.userType === 'host' ? '/host/homes' : '/'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      const u = await login(email, password);
      toast(`Welcome back, ${u.firstName}`);
      navigate(from || (u.userType === 'host' ? '/host/homes' : '/'), { replace: true });
    } catch (err) {
      setErrors(err.errors);
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your favourites, bookings and listings.">
      <form onSubmit={submit} className="space-y-5" noValidate>
        {message && (
          <div className="flex gap-3 rounded-xl bg-marigold/20 p-4 text-sm text-ink">
            <Info size={18} className="mt-0.5 shrink-0" />
            {message}
          </div>
        )}
        <ErrorList errors={errors} />
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className="field" />
        </div>
        <button type="submit" disabled={busy} className="btn btn-dark w-full !py-3.5">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">
        New to Ashray?{' '}
        <Link to="/signup" state={location.state} className="font-semibold text-ink underline underline-offset-4 hover:text-peacock">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
