import { Eye, EyeOff, Laptop, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { SkilloraLogo } from '../../components/SkilloraLogo';
import { Button } from '../../components/ui';
import { useAuth } from '../../data/firebase/useAuth';

export function SignInPage() {
  const navigate = useNavigate();
  const { signInWithEmail, signInWithGoogle, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setNotice('Please enter your email and password.');
      return;
    }
    if (!configured) {
      setNotice(
        'Firebase env vars are not configured yet. Continuing in your local Launchpad workspace.'
      );
      window.setTimeout(() => void navigate('/'), 700);
      return;
    }
    setSubmitting(true);
    setNotice(null);
    const res = await signInWithEmail(email.trim(), password);
    setSubmitting(false);
    if (res.ok) {
      void navigate('/');
    } else {
      setNotice(res.error ?? 'Sign-in failed.');
    }
  }

  async function handleGoogle() {
    setSubmitting(true);
    setNotice(null);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (res.ok) {
      void navigate('/');
    } else {
      setNotice(res.error ?? 'Google sign-in failed.');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-text">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link to="/" className="rounded-lg">
            <SkilloraLogo variant="full" tone="dark" />
          </Link>
          <p className="text-sm text-text-muted">Your next level starts here.</p>
        </div>

        <section
          aria-label="Sign in form"
          className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-7 shadow-(--shadow-card)"
        >
          <header className="space-y-1">
            <h1 className="font-display text-xl font-bold text-text">Sign in to your workspace</h1>
            <p className="text-xs text-text-muted">
              Continue your roadmaps, missions, and stashed course links.
            </p>
          </header>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-text">Email address</span>
              <div className="relative flex items-center">
                <Mail
                  className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.rivera@skillora.dev"
                  autoComplete="email"
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3.5 pl-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-text">Password</span>
              <div className="relative flex items-center">
                <Lock
                  className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pr-10 pl-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-text-muted hover:text-text"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            {notice ? (
              <p className="rounded-lg bg-surface-elevated px-3 py-2 text-xs text-text">{notice}</p>
            ) : null}

            <Button type="submit" loading={submitting} className="w-full">
              Sign In
            </Button>
          </form>

          {configured ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void handleGoogle()}
              disabled={submitting}
              className="w-full"
            >
              Continue with Google
            </Button>
          ) : null}

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-border" />
            <span className="shrink-0 bg-surface px-3 text-xs text-text-muted">or</span>
            <div className="w-full border-t border-border" />
          </div>

          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-bg"
          >
            <Laptop className="h-4 w-4 text-primary" aria-hidden="true" />
            Continue in Launchpad
          </Link>

          <p className="text-center text-xs text-text-muted">
            New to Skillora?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { registerWithEmail, configured } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setNotice('Please fill in your name, email, and password.');
      return;
    }
    if (!configured) {
      setNotice(
        'Firebase env vars are not configured yet. Opening your local Launchpad workspace.'
      );
      window.setTimeout(() => void navigate('/'), 700);
      return;
    }
    setSubmitting(true);
    setNotice(null);
    const res = await registerWithEmail(name.trim(), email.trim(), password);
    setSubmitting(false);
    if (res.ok) {
      void navigate('/');
    } else {
      setNotice(res.error ?? 'Registration failed.');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-text">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link to="/" className="rounded-lg">
            <SkilloraLogo variant="full" tone="dark" />
          </Link>
          <p className="text-sm text-text-muted">Your next level starts here.</p>
        </div>

        <section
          aria-label="Create account form"
          className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-7 shadow-(--shadow-card)"
        >
          <header className="space-y-1">
            <h1 className="font-display text-xl font-bold text-text">Create your account</h1>
            <p className="text-xs text-text-muted">
              Start building role-agnostic roadmaps, missions, and verified skill evidence.
            </p>
          </header>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-text">Full name</span>
              <div className="relative flex items-center">
                <User
                  className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3.5 pl-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-text">Email address</span>
              <div className="relative flex items-center">
                <Mail
                  className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.rivera@skillora.dev"
                  autoComplete="email"
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3.5 pl-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-text">Password</span>
              <div className="relative flex items-center">
                <Lock
                  className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pr-10 pl-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-text-muted hover:text-text"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            {notice ? (
              <p className="rounded-lg bg-surface-elevated px-3 py-2 text-xs text-text">{notice}</p>
            ) : null}

            <Button type="submit" loading={submitting} className="w-full">
              Create Account
            </Button>
          </form>

          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-bg"
          >
            <Laptop className="h-4 w-4 text-primary" aria-hidden="true" />
            Continue in Launchpad
          </Link>

          <p className="text-center text-xs text-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
