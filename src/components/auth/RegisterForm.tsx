import { useState, type FormEvent, type ReactElement } from 'react';
import {
  evaluateAgeRule,
  USER_ROLES,
  USER_SPORTS,
  type UserRole,
  type UserSport,
} from '../../lib/authTypes';
import PasswordStrengthMeter from './PasswordStrengthMeter';

interface RegisterFormProps {
  authMode: 'supabase' | 'demo';
  csrfToken: string;
}

/**
 * Interactive athlete/coach registration form enforcing password strength and under-16 / 16-17 age safeguards.
 */
export default function RegisterForm({
  authMode,
  csrfToken,
}: RegisterFormProps): ReactElement {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('Athlete');
  const [mainSport, setMainSport] = useState<UserSport>('Football');
  const [country, setCountry] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [productUpdates, setProductUpdates] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [inboxState, setInboxState] = useState<{
    email: string;
    ageGroup: '16-17' | '18+';
    parentEmail: string | null;
    demoVerifyUrl?: string;
    resendNotice?: string;
  } | null>(null);
  const [resending, setResending] = useState(false);

  const ageCheck = dateOfBirth ? evaluateAgeRule(dateOfBirth) : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (ageCheck?.status === 'under-16') {
      setErrorMessage(ageCheck.message);
      return;
    }
    if (!dateOfBirth || !ageCheck || ageCheck.status === 'invalid') {
      setErrorMessage('Please enter a valid date of birth.');
      return;
    }
    if (ageCheck.status === 'minor-16-17') {
      if (!parentEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail.trim())) {
        setErrorMessage('Ages 16–17 require a valid parent or guardian email address.');
        return;
      }
      if (parentEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
        setErrorMessage('Parent or guardian email must be different from your email.');
        return;
      }
    }
    if (!country.trim()) {
      setErrorMessage('Please enter your country.');
      return;
    }
    if (!acceptTerms) {
      setErrorMessage('Please accept the Terms and Privacy Policy to register.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
          mainSport,
          country: country.trim(),
          dateOfBirth,
          parentEmail: ageCheck.status === 'minor-16-17' ? parentEmail.trim().toLowerCase() : '',
          acceptTerms,
          productUpdates,
          csrfToken,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        email?: string;
        ageGroup?: '16-17' | '18+';
        parentEmail?: string | null;
        demoVerifyUrl?: string;
      };

      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? 'Could not complete registration.');
        return;
      }

      setInboxState({
        email: data.email ?? email.trim().toLowerCase(),
        ageGroup: data.ageGroup ?? (ageCheck.status === 'minor-16-17' ? '16-17' : '18+'),
        parentEmail: data.parentEmail ?? null,
        demoVerifyUrl: data.demoVerifyUrl,
      });
    } catch {
      setErrorMessage('Network error submitting registration. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend(): Promise<void> {
    if (!inboxState) return;
    setResending(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/auth/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: inboxState.email, csrfToken }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        demoVerifyUrl?: string;
        error?: string;
      };
      if (!response.ok) {
        setErrorMessage(data.error ?? 'Could not resend confirmation email.');
        return;
      }
      setInboxState({
        ...inboxState,
        demoVerifyUrl: data.demoVerifyUrl ?? inboxState.demoVerifyUrl,
        resendNotice:
          data.message ?? 'A fresh confirmation link has been sent to your inbox.',
      });
    } catch {
      setErrorMessage('Network error resending email.');
    } finally {
      setResending(false);
    }
  }

  if (inboxState) {
    return (
      <div
        className="mx-auto w-full max-w-[560px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl"
        role="status"
        aria-live="polite"
      >
        <span className="inline-flex items-center rounded-full bg-blue-soft px-ds-sm py-1 font-mono text-caption font-semibold uppercase tracking-wider text-primary">
          Verification sent
        </span>
        <h2 className="m-0 mt-ds-sm font-display text-heading-lg text-ink">
          Check your inbox
        </h2>
        <p className="m-0 mt-ds-sm text-body text-ink/85">
          We sent a confirmation link to <strong className="text-ink">{inboxState.email}</strong>. Open the link to verify your email address and activate sign-in.
        </p>

        {inboxState.ageGroup === '16-17' && (
          <div className="mt-ds-md rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md text-body-sm text-ink">
            <p className="m-0 font-semibold text-accent-purple">
              Parent / guardian safeguard (ages 16–17)
            </p>
            <p className="m-0 mt-1">
              Because you are aged 16–17, we also queued a guardian approval notice for{' '}
              <strong>{inboxState.parentEmail}</strong>. Your account remains limited until your guardian confirms.
            </p>
          </div>
        )}

        {inboxState.resendNotice && (
          <p className="m-0 mt-ds-md rounded-sm bg-blue-soft px-ds-md py-ds-sm text-body-sm font-semibold text-primary">
            {inboxState.resendNotice}
          </p>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="m-0 mt-ds-md rounded-sm bg-accent-purple-soft px-ds-md py-ds-sm text-body-sm font-semibold text-ink"
          >
            {errorMessage}
          </p>
        )}

        {authMode === 'demo' && inboxState.demoVerifyUrl && (
          <div className="mt-ds-lg rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md">
            <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-accent-purple">
              Demo mode verification
            </p>
            <p className="m-0 mt-1 text-body-sm text-ink">
              In Demo mode without an SMTP/Supabase server, use this simulated verification link to confirm your inbox immediately:
            </p>
            <a
              href={inboxState.demoVerifyUrl}
              className="mt-ds-sm inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover no-underline"
            >
              Confirm email &amp; open account &#8594;
            </a>
          </div>
        )}

        <div className="mt-ds-lg flex flex-wrap items-center gap-ds-sm">
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft disabled:opacity-60 cursor-pointer"
          >
            {resending ? 'Resending...' : 'Resend confirmation email'}
          </button>

          <a
            href="/login"
            className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4"
          >
            Back to log in
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[600px] rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
      {authMode === 'demo' && (
        <div className="mb-ds-lg rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md text-caption text-ink">
          <span className="mr-2 inline-flex items-center rounded-full bg-accent-purple px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-on-dark">
            Demo Mode
          </span>
          Account registration, age verification rules, and inbox confirmation run using signed{' '}
          <code className="font-mono">httpOnly</code> demo cookies until Supabase env keys are added.
        </div>
      )}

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
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2">
          <div>
            <label htmlFor="reg-name" className="block text-body-sm font-semibold text-ink">
              Full name
            </label>
            <input
              id="reg-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Murphy"
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-body-sm font-semibold text-ink">
              Email address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@club.sport"
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-body-sm font-semibold text-ink">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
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

        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="reg-role" className="block text-body-sm font-semibold text-ink">
              Role
            </label>
            <div className="relative mt-1.5">
              <select
                id="reg-role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="min-h-[48px] w-full min-w-0 max-w-full appearance-none rounded-[14px] border border-hairline bg-canvas-soft pl-ds-md pr-10 text-body text-ink"
              >
                {USER_ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/75"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="reg-sport" className="block text-body-sm font-semibold text-ink">
              Main sport
            </label>
            <div className="relative mt-1.5">
              <select
                id="reg-sport"
                name="mainSport"
                value={mainSport}
                onChange={(e) => setMainSport(e.target.value as UserSport)}
                className="min-h-[48px] w-full min-w-0 max-w-full appearance-none rounded-[14px] border border-hairline bg-canvas-soft pl-ds-md pr-10 text-body text-ink"
              >
                {USER_SPORTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/75"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2">
          <div>
            <label htmlFor="reg-country" className="block text-body-sm font-semibold text-ink">
              Country
            </label>
            <input
              id="reg-country"
              name="country"
              type="text"
              autoComplete="country-name"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Ireland, Germany, UK..."
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
            />
          </div>

          <div>
            <label htmlFor="reg-dob" className="block text-body-sm font-semibold text-ink">
              Date of birth
            </label>
            <input
              id="reg-dob"
              name="dateOfBirth"
              type="date"
              required
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
            />
          </div>
        </div>

        {/* Dynamic Age Rule Feedback & Guardian Email for 16-17 */}
        {ageCheck?.status === 'under-16' && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-sm border border-accent-purple/40 bg-accent-purple-soft p-ds-md text-body-sm font-semibold text-ink"
          >
            {ageCheck.message}
          </div>
        )}

        {ageCheck?.status === 'minor-16-17' && (
          <div className="rounded-sm border border-primary/30 bg-blue-soft p-ds-md">
            <p className="m-0 text-body-sm font-semibold text-primary">
              Guardian approval required (age {ageCheck.age})
            </p>
            <p className="m-0 mt-1 text-caption text-ink/85">{ageCheck.message}</p>

            <label
              htmlFor="reg-parent-email"
              className="mt-ds-sm block text-body-sm font-semibold text-ink"
            >
              Parent or guardian email
            </label>
            <input
              id="reg-parent-email"
              name="parentEmail"
              type="email"
              required
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="parent@family.example"
              className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas px-ds-md text-body text-ink"
            />
          </div>
        )}

        {/* Legal & Product Updates Checkboxes */}
        <div className="flex flex-col gap-ds-xs border-t border-hairline pt-ds-md">
          <label className="flex cursor-pointer items-start gap-ds-xs text-body-sm text-ink">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 size-5 shrink-0 accent-primary cursor-pointer"
            />
            <span>
              I accept the{' '}
              <a href="/terms" className="font-semibold text-primary underline underline-offset-4">
                Terms
              </a>{' '}
              and{' '}
              <a href="/privacy" className="font-semibold text-primary underline underline-offset-4">
                Privacy Policy
              </a>{' '}
              (required).
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-ds-xs text-body-sm text-ink/85">
            <input
              type="checkbox"
              checked={productUpdates}
              onChange={(e) => setProductUpdates(e.target.checked)}
              className="mt-1 size-5 shrink-0 accent-primary cursor-pointer"
            />
            <span>Receive optional KINETRA product &amp; 2027 pilot updates.</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading || ageCheck?.status === 'under-16'}
          className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="m-0 mt-ds-lg border-t border-hairline pt-ds-md text-center text-body-sm text-ink/85">
        Already registered?{' '}
        <a
          href="/login"
          className="font-semibold text-primary underline decoration-primary underline-offset-4"
        >
          Log in
        </a>
      </p>
    </div>
  );
}
