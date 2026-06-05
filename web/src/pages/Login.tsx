import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthWeb } from '../hooks/useAuthWeb';
import { appName } from '../theme';

export function Login() {
  const { signIn, signOut, user, loading: authLoading } = useAuthWeb();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigate('/feed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return <p className="mx-auto max-w-md px-4 py-16 text-center text-textMuted">Loading…</p>;
  }

  if (user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-text">
          Signed in as <strong>{user.email}</strong>
        </p>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-6 rounded-2xl border border-border px-6 py-3 font-semibold text-text"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold text-text">Sign in to {appName.latin}</h1>
      <p className="mt-2 text-textMuted">Use the same Supabase account as the mobile app.</p>

      <form onSubmit={(e) => void onSubmit(e)} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-text">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-xl border border-border bg-card px-4 py-3 outline-none focus:border-cyan"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-text">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-border bg-card px-4 py-3 outline-none focus:border-cyan"
          />
        </div>
        {error ? <p className="text-sm text-error">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-2xl bg-cyan py-3 font-bold text-white hover:bg-cyanDim disabled:opacity-50"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-textMuted">
        New seller?{' '}
        <Link to="/" className="font-semibold text-cyan">
          Download the mobile app
        </Link>{' '}
        to register.
      </p>
    </div>
  );
}
