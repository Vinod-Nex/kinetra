import { useState, type FormEvent, type ReactElement } from 'react';

interface ForgotPasswordFormProps {
  authMode: 'supabase' | 'demo';
  csrfToken: string;
}

/**
 * Neutral password recovery request form without user-enumeration leaks.
 */
export default function ForgotPasswordForm({
  authMode,
  csrfToken,
}: ForgotPasswordFormProps): ReactElement {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    message: string;
    demoResetUrl?: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: trimmed, csrfToken }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        demoResetUrl?: string;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? 'Could not submit reset request.');
        return;
      }

      setSentResult({
        message:
          data.message ??
          'If an account exists for that email address, we have sent password reset instructions.',
        demoResetUrl: data.demoResetUrl,
      });
    } catch {
      setErrorMessage('Network error submitting request. Please try again.');
    } finally {
      setLoading(false);
    }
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

      {sentResult ? (
        <div role="status" aria-live="polite" className="flex flex-col gap-ds-md">
          <span className="w-fit rounded-full bg-blue-soft px-ds-sm py-1 font-mono text-caption font-semibold uppercase tracking-wider text-primary">
            Request received
          </span>
          <h2 className="m-0 font-display text-heading-md text-ink">
            Check your email
          </h2>
          <p className="m-0 text-body text-ink/85">{sentResult.message}</p>

          {authMode === 'demo' && sentResult.demoResetUrl && (
            <div className="rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md">
              <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-accent-purple">
                Demo mode recovery link
              </p>
              <p className="m-0 mt-1 text-caption text-ink">
                No mail server is attached in Demo mode. Use this signed recovery token link to test setting a new password:
              </p>
              <a
                href={sentResult.demoResetUrl}
                className="mt-ds-sm inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover no-underline"
              >
                Open password reset form &#8594;
              </a>
            </div>
          )}

          <a
            href="/login"
            className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4"
          >
            Back to log in
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-ds-md">
          <p className="m-0 text-body-sm text-ink/85">
            Enter your email address. For security, we never disclose whether an address is registered before sending reset instructions.
          </p>

          <div>
            <label htmlFor="forgot-email" className="block text-body-sm font-semibold text-ink">
              Email address
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@club.sport"
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-65 cursor-pointer"
          >
            {loading ? 'Sending...' : 'Send reset instructions'}
          </button>

          <p className="m-0 text-center text-body-sm text-ink/85">
            Remembered it?{' '}
            <a href="/login" className="font-semibold text-primary underline underline-offset-4">
              Log in
            </a>
          </p>
        </form>
      )}
    </div>
  );
}
