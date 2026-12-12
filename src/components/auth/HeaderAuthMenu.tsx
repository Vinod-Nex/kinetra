import { useEffect, useRef, useState, type ReactElement } from 'react';
import { HEADER_ACTIONS } from '../../lib/brand';
import {
  AVATAR_TONES,
  getInitials,
  type PublicAuthUser,
} from '../../lib/authTypes';

interface HeaderAuthMenuProps {
  initialUser?: PublicAuthUser | null;
  initialCsrfToken?: string;
  variant?: 'desktop' | 'mobile';
}

/**
 * Header auth controls: shows Log in + Join the pilot when signed out,
 * or an accessible Avatar dropdown menu (Account, Dashboard, POST Log out) when signed in.
 */
export default function HeaderAuthMenu({
  initialUser,
  initialCsrfToken = '',
  variant = 'desktop',
}: HeaderAuthMenuProps): ReactElement {
  const [user, setUser] = useState<PublicAuthUser | null>(initialUser ?? null);
  const [csrfToken, setCsrfToken] = useState<string>(initialCsrfToken);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // On static prerendered pages (initialUser undefined) or when logged in without CSRF, hydrate from session API
    if (initialUser === undefined || !initialCsrfToken) {
      let active = true;
      fetch('/api/auth/session', { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { user?: PublicAuthUser | null; csrfToken?: string } | null) => {
          if (!active || !data) return;
          if (initialUser === undefined) {
            setUser(data.user ?? null);
          }
          if (data.csrfToken) {
            setCsrfToken(data.csrfToken);
          }
        })
        .catch(() => {
          // Leave default logged-out controls if network fetch fails
        });
      return () => {
        active = false;
      };
    }
    return undefined;
  }, [initialUser, initialCsrfToken]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!user) {
    if (variant === 'mobile') {
      return (
        <div className="flex flex-col gap-ds-sm">
          <a
            href={HEADER_ACTIONS.login.href}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-ds-sm text-body font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
          >
            {HEADER_ACTIONS.login.label}
          </a>
          <a
            href={HEADER_ACTIONS.pilot.href}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover no-underline"
          >
            {HEADER_ACTIONS.pilot.label}
          </a>
        </div>
      );
    }

    return (
      <div className="hidden items-center gap-ds-xs lg:flex">
        <a
          href={HEADER_ACTIONS.login.href}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-body-sm font-semibold text-ink shadow-pill transition-colors hover:bg-canvas-soft motion-reduce:transition-none no-underline"
        >
          {HEADER_ACTIONS.login.label}
        </a>
        <a
          href={HEADER_ACTIONS.pilot.href}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-md py-2 text-body-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover motion-reduce:transition-none no-underline"
        >
          {HEADER_ACTIONS.pilot.label}
        </a>
      </div>
    );
  }

  const toneObj =
    AVATAR_TONES.find((t) => t.id === user.avatarTone) ?? AVATAR_TONES[0];
  const initials = getInitials(user.fullName, user.email);

  if (variant === 'mobile') {
    return (
      <div className="flex flex-col gap-ds-sm">
        <div className="flex items-center gap-ds-sm rounded-sm bg-canvas-soft p-ds-sm">
          <span
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full font-mono text-body-sm font-bold"
            style={{ backgroundColor: toneObj.bg, color: toneObj.fg }}
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-body-sm font-bold text-ink">{user.fullName}</p>
            <p className="m-0 truncate font-mono text-caption text-ink/80">
              {user.role} {user.authMode === 'demo' ? '· Demo' : ''}
            </p>
          </div>
        </div>

        <a
          href="/account"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-ds-sm text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
        >
          Account
        </a>
        <a
          href="/dashboard"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover no-underline"
        >
          Dashboard
        </a>
        <form action="/logout" method="post" className="w-full">
          <input type="hidden" name="csrfToken" value={csrfToken} />
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-hairline bg-canvas-soft px-ds-lg py-ds-sm text-body-sm font-semibold text-ink hover:bg-blue-soft cursor-pointer"
          >
            Log out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative hidden lg:block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="header-user-menu"
        className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas py-1 pl-1.5 pr-ds-sm text-body-sm font-semibold text-ink shadow-pill transition-colors hover:bg-canvas-soft cursor-pointer"
        data-testid="header-avatar-button"
      >
        <span
          className="inline-flex size-8 items-center justify-center rounded-full font-mono text-caption font-bold"
          style={{ backgroundColor: toneObj.bg, color: toneObj.fg }}
          aria-hidden="true"
        >
          {initials}
        </span>
        <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
        <span className="sr-only"> — account menu ({user.fullName})</span>
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="currentColor"
          aria-hidden="true"
          className={`transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          id="header-user-menu"
          role="menu"
          aria-label="Signed-in account navigation"
          className="absolute right-0 mt-ds-xs w-[272px] overflow-hidden rounded-md border border-hairline bg-canvas text-ink shadow-float z-[60]"
        >
          <div className="border-b border-hairline bg-canvas-soft px-ds-md py-ds-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 truncate text-body-sm font-bold text-ink">{user.fullName}</p>
              {user.authMode === 'demo' && (
                <span className="shrink-0 rounded-full bg-accent-purple-soft px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-accent-purple">
                  Demo
                </span>
              )}
            </div>
            <p className="m-0 truncate text-caption text-ink/80">{user.email}</p>
            <p className="m-0 mt-1 font-mono text-[11px] font-semibold text-primary">
              {user.role} · {user.mainSport}
              {user.limitedAccount ? ' · Limited (16–17)' : ''}
            </p>
          </div>

          <div className="flex flex-col p-ds-xs">
            <a
              role="menuitem"
              href="/account"
              className="flex min-h-[44px] items-center justify-between rounded-sm px-ds-sm py-2 text-body-sm font-semibold text-ink hover:bg-blue-soft hover:text-primary no-underline"
            >
              <span>Account</span>
              <span aria-hidden="true" className="text-caption text-primary">&#8594;</span>
            </a>

            <a
              role="menuitem"
              href="/dashboard"
              className="flex min-h-[44px] items-center justify-between rounded-sm px-ds-sm py-2 text-body-sm font-semibold text-ink hover:bg-blue-soft hover:text-primary no-underline"
            >
              <span>Dashboard</span>
              <span aria-hidden="true" className="text-caption text-primary">&#8594;</span>
            </a>

            <form action="/logout" method="post" className="mt-1 border-t border-hairline pt-1">
              <input type="hidden" name="csrfToken" value={csrfToken} />
              <button
                type="submit"
                role="menuitem"
                className="flex min-h-[44px] w-full items-center justify-between rounded-sm px-ds-sm py-2 text-left text-body-sm font-semibold text-ink hover:bg-canvas-soft cursor-pointer"
                data-testid="header-logout-btn"
              >
                <span>Log out</span>
                <span aria-hidden="true" className="font-mono text-caption text-ink/75">POST</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
