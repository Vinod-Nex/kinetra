import { useEffect, useState, type FormEvent, type ReactElement } from 'react';
import { createSupabaseBrowserClient } from '../../lib/supabase';
import PasswordStrengthMeter from './PasswordStrengthMeter';

interface ResetPasswordFormProps {
  authMode: 'supabase' | 'demo';
  csrfToken: string;
  demoToken: string;
  demoTokenValid: boolean;
  supabaseHasRecoveryUser: boolean;
}

/**
 * Sets a new password after verifying a Demo HMAC recovery token or Supabase recovery session.
 */
export default function ResetPasswordForm({
  authMode,
  csrfToken,
  demoToken,
  demoTokenValid,
  supabaseHasRecoveryUser,
}: ResetPasswordFormProps): ReactElement {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hashRecoveryReady, setHashRecoveryReady] = useState(supabaseHasRecoveryUser);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    if (authMode === 'supabase' && !supabaseHasRecoveryUser && typeof window !== 'undefined') {
      if (window.location.hash.includes('type=recovery') || window.location.hash.includes('access_token=')) {
        const supabase = createSupabaseBrowserClient();
        supabase?.auth.getSession().then(({ data }) => {
          if (data.session) setHashRecoveryReady(true);
        });
      }
    }
  }, [authMode, supabaseHasRecoveryUser]);

  const tokenAuthorized = authMode === 'demo' ? demoTokenValid : hashRecoveryReady;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          password,
          confirmPassword,
          token: demoToken,
          csrfToken,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? 'Could not reset password.');
        return;
      }
      setResetDone(true);
    } catch {
      setErrorMessage('Network error resetting password.');
    } finally {
      setLoading(false);
    }
  }

  if (resetDone) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto w-full max-w-[500px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl"
      >
        <span className="inline-flex items-center rounded-full bg-blue-soft px-ds-sm py-1 font-mono text-caption font-semibold uppercase tracking-wider text-primary">
          Password updated
        </span>
        <h2 className="m-0 mt-ds-sm font-display text-heading-md text-ink">
          Your password has been reset
        </h2>
        <p className="m-0 mt-ds-xs text-body text-ink/85">
          All previous sessions have been rotated for security. You can now sign in with your new password.
        </p>
        <a
          href="/login?reset=success"
          className="mt-ds-lg inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover no-underline"
        >
          Log in now
        </a>
      </div>
    );
  }

  if (!tokenAuthorized) {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="mx-auto w-full max-w-[500px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl"
      >
        <span className="inline-flex items-center rounded-full bg-accent-purple-soft px-ds-sm py-1 font-mono text-caption font-semibold uppercase tracking-wider text-accent-purple">
          Recovery token invalid or missing
        </span>
        <h2 className="m-0 mt-ds-sm font-display text-heading-md text-ink">
          This reset link is no longer valid
        </h2>
        <p className="m-0 mt-ds-xs text-body text-ink/85">
          For security, recovery tokens expire quickly and can only be verified from an active reset link. Request a fresh password reset link to continue.
        </p>
        <div className="mt-ds-lg flex flex-wrap gap-ds-sm">
          <a
            href="/forgot-password"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-ds-lg py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover no-underline"
          >
            Request new reset link
          </a>
          <a
            href="/login"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
          >
            Back to log in
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[500px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-ds-md rounded-sm border border-accent-purple/40 bg-accent-purple-soft px-ds-md py-ds-sm text-body-sm font-semibold text-ink"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-ds-md">
        <div>
          <label htmlFor="reset-password" className="block text-body-sm font-semibold text-ink">
            New password
          </label>
          <div className="relative mt-1.5">
            <input
              id="reset-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft pl-ds-md pr-20 text-body text-ink"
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
          <PasswordStrengthMeter password={password} />
        </div>

        <div>
          <label htmlFor="reset-confirm" className="block text-body-sm font-semibold text-ink">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-65 cursor-pointer"
        >
          {loading ? 'Updating...' : 'Set new password'}
        </button>
      </form>
    </div>
  );
}
