import { useState, type FormEvent, type ReactElement } from 'react';
import { DEMO_SEED_CREDENTIALS } from '../../lib/demoAuthStore';

interface LoginFormProps {
  authMode: 'supabase' | 'demo';
  csrfToken: string;
  nextPath: string;
  initialNotice?: string | null;
  initialError?: string | null;
}

/**
 * Interactive log in experience supporting password, magic link, Google OAuth, and Demo Mode.
 */
export default function LoginForm({
  authMode,
  csrfToken,
  nextPath,
  initialNotice = null,
  initialError = null,
}: LoginFormProps): ReactElement {
  const [loginMode, setLoginMode] = useState<'password' | 'magic-link'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [statusMessage, setStatusMessage] = useState<string | null>(initialNotice);
  const [demoMagicLink, setDemoMagicLink] = useState<string | null>(null);

  function fillDemoCredentials(): void {
    setEmail(DEMO_SEED_CREDENTIALS.email);
    setPassword(DEMO_SEED_CREDENTIALS.password);
    setErrorMessage(null);
    setStatusMessage('Demo credentials filled. Click Log in to inspect your account.');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setDemoMagicLink(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (loginMode === 'password' && !password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          method: loginMode,
          email: trimmedEmail,
          password,
          next: nextPath,
          csrfToken,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        redirectTo?: string;
        demoMagicLink?: string;
      };

      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? 'Sign-in could not be completed. Please try again.');
        return;
      }

      if (loginMode === 'magic-link') {
        setStatusMessage(
          data.message ?? 'If an account matches that email, a one-time link has been sent.',
        );
        if (data.demoMagicLink) {
          setDemoMagicLink(data.demoMagicLink);
        }
        return;
      }

      window.location.assign(data.redirectTo ?? nextPath);
    } catch {
      setErrorMessage('Network error while signing in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin(): Promise<void> {
    setErrorMessage(null);
    setStatusMessage(null);
    setGoogleLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          method: 'google',
          next: nextPath,
          csrfToken,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        oauthUrl?: string;
        redirectTo?: string;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? 'Google sign-in failed.');
        return;
      }
      window.location.assign(data.oauthUrl ?? data.redirectTo ?? nextPath);
    } catch {
      setErrorMessage('Network error starting Google sign-in.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[500px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
      {authMode === 'demo' && (
        <div className="mb-ds-lg rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-accent-purple px-ds-xs py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-on-dark">
              Demo Mode
            </span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-caption font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover cursor-pointer"
            >
              Fill demo athlete credentials
            </button>
          </div>
          <p className="m-0 mt-ds-xs text-caption text-ink">
            Supabase keys are not configured yet, so auth runs in clearly labelled Demo mode using signed{' '}
            <code className="font-mono">httpOnly</code> cookies. Seed user:{' '}
            <code className="font-mono">{DEMO_SEED_CREDENTIALS.email}</code> /{' '}
            <code className="font-mono">{DEMO_SEED_CREDENTIALS.password}</code>
          </p>
        </div>
      )}

      {/* Password vs Magic Link Switch */}
      <div
        role="tablist"
        aria-label="Choose sign-in method"
        className="grid grid-cols-2 gap-ds-xs rounded-full bg-canvas-soft p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={loginMode === 'password'}
          onClick={() => {
            setLoginMode('password');
            setErrorMessage(null);
            setDemoMagicLink(null);
          }}
          className={`min-h-[40px] rounded-full px-ds-sm text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
            loginMode === 'password'
              ? 'bg-canvas text-ink shadow-pill'
              : 'text-ink/80 hover:text-ink'
          }`}
        >
          Email &amp; password
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={loginMode === 'magic-link'}
          onClick={() => {
            setLoginMode('magic-link');
            setErrorMessage(null);
          }}
          className={`min-h-[40px] rounded-full px-ds-sm text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
            loginMode === 'magic-link'
              ? 'bg-canvas text-ink shadow-pill'
              : 'text-ink/80 hover:text-ink'
          }`}
        >
          Magic link
        </button>
      </div>

      {/* Accessible Live Alerts */}
      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-ds-md rounded-sm border border-accent-purple/40 bg-accent-purple-soft px-ds-md py-ds-sm text-body-sm font-semibold text-ink"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mt-ds-md rounded-sm border border-primary/30 bg-blue-soft px-ds-md py-ds-sm text-body-sm font-semibold text-ink"
        >
          <p className="m-0">{statusMessage}</p>
          {demoMagicLink && (
            <p className="m-0 mt-ds-xs">
              <a
                href={demoMagicLink}
                className="font-semibold text-primary underline decoration-primary underline-offset-4"
              >
                Demo inbox: Open one-time magic link &#8594;
              </a>
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-ds-lg flex flex-col gap-ds-md">
        <div>
          <label htmlFor="login-email" className="block text-body-sm font-semibold text-ink">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@club.sport"
            className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink placeholder:text-ink/60"
          />
        </div>

        {loginMode === 'password' && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="block text-body-sm font-semibold text-ink">
                Password
              </label>
              <a
                href="/forgot-password"
                className="text-caption font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Forgot password?
              </a>
            </div>

            <div className="relative mt-1.5">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft pl-ds-md pr-20 text-body text-ink placeholder:text-ink/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-hairline bg-canvas px-ds-xs py-1 font-mono text-caption font-semibold text-ink hover:bg-canvas-soft cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-65 cursor-pointer"
        >
          {loading
            ? loginMode === 'magic-link'
              ? 'Sending link...'
              : 'Signing in...'
            : loginMode === 'magic-link'
              ? 'Email me a magic link'
              : 'Log in'}
        </button>
      </form>

      {/* Divider + OAuth */}
      <div className="my-ds-lg flex items-center gap-ds-sm">
        <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/75">
          Or
        </span>
        <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
      </div>

      <button
        type="button"
        disabled={googleLoading}
        onClick={handleGoogleLogin}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-lg py-ds-sm text-body-sm font-semibold text-ink shadow-pill transition-colors hover:bg-canvas-soft disabled:cursor-wait disabled:opacity-65 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            fill="#1868db"
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.2c1.9-1.8 3.1-4.4 3.1-7.5Z"
          />
          <path
            fill="#292a2e"
            d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.7A10 10 0 0 0 12 22Z"
          />
        </svg>
        <span>{googleLoading ? 'Connecting Google...' : 'Continue with Google'}</span>
      </button>

      <p className="m-0 mt-ds-lg border-t border-hairline pt-ds-md text-center text-body-sm text-ink/85">
        New to KINETRA.?{' '}
        <a
          href="/register"
          className="font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
        >
          Create account
        </a>
      </p>
    </div>
  );
}
