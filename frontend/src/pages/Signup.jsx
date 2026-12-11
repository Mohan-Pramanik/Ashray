import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, House, Luggage, Circle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import { ErrorList } from '../components/States';

// Mirrors the rules enforced by the backend
const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'A number', test: (p) => /[0-9]/.test(p) },
  { label: 'A special character', test: (p) => /[\W_]/.test(p) },
];

const ROLES = [
  { value: 'guest', title: 'Guest', text: 'Find and book stays', icon: Luggage },
  { value: 'host', title: 'Host', text: 'List my home', icon: House },
];

export default function Signup() {
  const { user, signup } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: params.get('role') === 'host' ? 'host' : 'guest',
    termAccept: false,
  });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  if (user && !busy) return <Navigate to={user.userType === 'host' ? '/host/homes' : '/'} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      const u = await signup(form);
      toast(`Welcome to Ashray, ${u.firstName}`);
      navigate(u.userType === 'host' ? '/host/homes/new' : '/stays', { replace: true });
    } catch (err) {
      setErrors(err.errors);
      setBusy(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes a minute. Choose how you’ll use Ashray.">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <ErrorList errors={errors} />

        <fieldset>
          <legend className="label">I’m here as a</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map(({ value, title, text, icon: Icon }) => (
              <label
                key={value}
                className={`flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                  form.userType === value ? 'border-ink bg-marigold/20' : 'border-line bg-chalk hover:border-ink/40'
                }`}
              >
                <input type="radio" name="userType" value={value} checked={form.userType === value} onChange={set('userType')} className="sr-only" />
                <Icon size={20} className="text-peacock" />
                <span className="font-semibold">{title}</span>
                <span className="text-xs text-muted">{text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="label">First name</label>
            <input id="firstName" autoComplete="given-name" required value={form.firstName} onChange={set('firstName')} placeholder="Aditi" className="field" />
          </div>
          <div>
            <label htmlFor="lastName" className="label">Last name</label>
            <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} placeholder="Sen" className="field" />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" className="field" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" autoComplete="new-password" required value={form.password} onChange={set('password')} className="field" />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label">Confirm password</label>
            <input id="confirmPassword" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={set('confirmPassword')} className="field" />
          </div>
        </div>

        <ul className="grid gap-1.5 text-xs sm:grid-cols-2" aria-label="Password requirements">
          {PASSWORD_RULES.map((r) => {
            const ok = r.test(form.password);
            return (
              <li key={r.label} className={`flex items-center gap-2 ${ok ? 'text-peacock' : 'text-muted'}`}>
                {ok ? <Check size={14} /> : <Circle size={14} />}
                {r.label}
                <span className="sr-only">{ok ? '(done)' : '(not met)'}</span>
              </li>
            );
          })}
        </ul>

        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-muted">
          <input type="checkbox" checked={form.termAccept} onChange={set('termAccept')} className="mt-1 size-4 accent-[var(--color-peacock)]" />
          <span>I accept the terms and conditions.</span>
        </label>

        <button type="submit" disabled={busy} className="btn btn-dark w-full !py-3.5">
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink underline underline-offset-4 hover:text-peacock">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
