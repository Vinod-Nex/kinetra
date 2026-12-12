import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactElement } from 'react';
import {
  AVATAR_TONES,
  getInitials,
  USER_ROLES,
  USER_SPORTS,
  type AvatarTone,
  type PublicAuthUser,
  type UserRole,
  type UserSport,
  type VisibilityScope,
} from '../../lib/authTypes';
import { KIT_SIZES, type KitSize } from '../../data/products';
import PasswordStrengthMeter from './PasswordStrengthMeter';

type AccountTabId =
  | 'profile'
  | 'security'
  | 'my-kit'
  | 'orders'
  | 'privacy'
  | 'notifications';

const TABS: readonly { id: AccountTabId; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'my-kit', label: 'My kit' },
  { id: 'orders', label: 'Orders' },
  { id: 'privacy', label: 'Data wallet and privacy' },
  { id: 'notifications', label: 'Notifications' },
];

interface AccountPortalProps {
  initialUser: PublicAuthUser;
  csrfToken: string;
}

/**
 * Full signed-in account portal with 6 accessible tabs, hardware kit registry, and GDPR Data Wallet.
 */
export default function AccountPortal({
  initialUser,
  csrfToken,
}: AccountPortalProps): ReactElement {
  const [user, setUser] = useState<PublicAuthUser>(initialUser);
  const [activeTab, setActiveTab] = useState<AccountTabId>('profile');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Profile tab form state
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [role, setRole] = useState<UserRole>(initialUser.role);
  const [mainSport, setMainSport] = useState<UserSport>(initialUser.mainSport);
  const [country, setCountry] = useState(initialUser.country);
  const [avatarTone, setAvatarTone] = useState<AvatarTone>(initialUser.avatarTone);
  const [avatarCustomLabel, setAvatarCustomLabel] = useState<string>(
    initialUser.avatarCustomLabel ?? '',
  );

  // Security tab form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // My kit form state
  const [kitSerial, setKitSerial] = useState('');
  const [kitNickname, setKitNickname] = useState('');
  const [kitSize, setKitSize] = useState<KitSize>('M');

  // Privacy tab form state
  const [visibility, setVisibility] = useState<VisibilityScope>(
    initialUser.consents.visibility,
  );
  const [productUpdates, setProductUpdates] = useState<boolean>(
    initialUser.consents.productUpdates,
  );
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Notifications tab state
  const [notifications, setNotifications] = useState(initialUser.notifications);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number): void {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      setActiveTab(TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  async function postAccountAction(
    body: Record<string, unknown>,
    successMsg: string,
  ): Promise<{ ok: boolean; redirectTo?: string; user?: PublicAuthUser }> {
    setSaving(true);
    setStatusBanner(null);
    setErrorBanner(null);

    try {
      const response = await fetch('/api/auth/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ ...body, csrfToken }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        user?: PublicAuthUser;
        redirectTo?: string;
      };
      if (!response.ok || !data.ok) {
        setErrorBanner(data.error ?? 'Could not save account changes.');
        return { ok: false };
      }

      if (data.user) {
        setUser(data.user);
      }
      if (data.redirectTo) {
        window.location.assign(data.redirectTo);
        return { ok: true, redirectTo: data.redirectTo };
      }
      setStatusBanner(data.message ?? successMsg);
      return { ok: true, user: data.user };
    } catch {
      setErrorBanner('Network error updating account. Please try again.');
      return { ok: false };
    } finally {
      setSaving(false);
    }
  }

  function handleAvatarUploadPlaceholder(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarCustomLabel(file.name);
    }
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await postAccountAction(
      {
        action: 'update_profile',
        fullName,
        role,
        mainSport,
        country,
        avatarTone,
        avatarCustomLabel: avatarCustomLabel || null,
      },
      'Profile and avatar updated.',
    );
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const res = await postAccountAction(
      {
        action: 'change_password',
        currentPassword,
        newPassword,
      },
      'Password updated.',
    );
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
    }
  }

  async function handleRegisterKit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const res = await postAccountAction(
      {
        action: 'register_kit',
        serialNumber: kitSerial,
        nickname: kitNickname,
        size: kitSize,
      },
      'Kit registered to your account.',
    );
    if (res.ok) {
      setKitSerial('');
      setKitNickname('');
    }
  }

  async function handleSavePrivacy(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await postAccountAction(
      {
        action: 'update_privacy',
        visibility,
        productUpdates,
      },
      'Personal data wallet permissions saved.',
    );
  }

  async function handleSaveNotifications(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await postAccountAction(
      {
        action: 'update_notifications',
        ...notifications,
      },
      'Notification preferences updated.',
    );
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await postAccountAction(
      {
        action: 'delete_account',
        confirmText: deleteConfirmText,
      },
      'Account removed.',
    );
  }

  const activeTone = AVATAR_TONES.find((t) => t.id === avatarTone) ?? AVATAR_TONES[0];
  const initials = getInitials(user.fullName, user.email);

  return (
    <div className="flex flex-col gap-ds-lg">
      {/* Status & Mode Banners */}
      <div className="flex flex-col gap-ds-sm">
        {user.authMode === 'demo' && (
          <div className="flex flex-wrap items-center justify-between gap-ds-sm rounded-md border border-accent-purple/30 bg-accent-purple-soft px-ds-lg py-ds-md">
            <div>
              <span className="inline-flex items-center rounded-full bg-accent-purple px-ds-xs py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-on-dark">
                Demo Mode Session
              </span>
              <p className="m-0 mt-1 text-body-sm text-ink">
                Viewing and editing demo cookie session for <strong>{user.email}</strong>. Add{' '}
                <code className="font-mono">PUBLIC_SUPABASE_URL</code> &amp;{' '}
                <code className="font-mono">PUBLIC_SUPABASE_ANON_KEY</code> to switch seamlessly to Supabase Auth.
              </p>
            </div>
            <a
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center rounded-full bg-primary px-ds-md py-1.5 text-caption font-semibold text-on-primary hover:bg-primary-hover no-underline"
            >
              Open dashboard &#8594;
            </a>
          </div>
        )}

        {user.limitedAccount && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-ds-md rounded-md border border-primary/35 bg-blue-soft px-ds-lg py-ds-md"
          >
            <div>
              <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-primary">
                Limited minor account (ages 16–17)
              </p>
              <p className="m-0 mt-1 text-body-sm text-ink">
                Sharing and public squad visibility remain locked until guardian confirmation from{' '}
                <strong>{user.parentEmail ?? 'parent email'}</strong>.
              </p>
            </div>
            {user.authMode === 'demo' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  postAccountAction(
                    { action: 'confirm_guardian_demo' },
                    'Demo guardian confirmation recorded.',
                  )
                }
                className="inline-flex min-h-[40px] items-center rounded-full border border-hairline bg-canvas px-ds-md py-1.5 text-caption font-semibold text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
              >
                Demo: Simulate guardian approval
              </button>
            )}
          </div>
        )}

        {statusBanner && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-sm border border-primary/35 bg-blue-soft px-ds-md py-ds-sm text-body-sm font-semibold text-primary"
          >
            {statusBanner}
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            aria-live="assertive"
            className="rounded-sm border border-accent-purple/40 bg-accent-purple-soft px-ds-md py-ds-sm text-body-sm font-semibold text-ink"
          >
            {errorBanner}
          </div>
        )}
      </div>

      {/* Main Card with Accessible Tablist */}
      <div className="rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
        {/* Account Identity Summary Header */}
        <div className="flex flex-wrap items-center justify-between gap-ds-md border-b border-hairline pb-ds-lg">
          <div className="flex items-center gap-ds-md">
            <span
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-full font-mono text-heading-md font-extrabold shadow-pill"
              style={{ backgroundColor: activeTone.bg, color: activeTone.fg }}
              aria-hidden="true"
            >
              {initials}
            </span>
            <div>
              <h2 className="m-0 font-display text-heading-md text-ink">{user.fullName}</h2>
              <p className="m-0 text-body-sm text-ink/80">
                {user.email} · <span className="font-semibold text-primary">{user.role}</span> · {user.mainSport}
              </p>
            </div>
          </div>

          <a
            href="/api/auth/export"
            download="kinetra-data-wallet-export.json"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-caption font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
          >
            Export my data (JSON)
          </a>
        </div>

        {/* 6-Tab Navigation */}
        <div
          role="tablist"
          aria-label="Account sections"
          className="mt-ds-lg flex flex-wrap gap-ds-xs border-b border-hairline pb-ds-md"
        >
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`acc-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`acc-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActiveTab(tab.id);
                  setStatusBanner(null);
                  setErrorBanner(null);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`inline-flex min-h-[44px] items-center rounded-full px-ds-md py-2 text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
                  selected
                    ? 'bg-primary text-on-primary'
                    : 'border border-hairline bg-canvas-soft text-ink hover:bg-blue-soft'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div id="acc-panel-profile" role="tabpanel" aria-labelledby="acc-tab-profile" className="pt-ds-xl">
            <h3 className="m-0 font-display text-heading-sm text-ink">
              Profile details &amp; avatar
            </h3>
            <p className="m-0 mt-1 text-body-sm text-ink/80">
              Update your athlete or staff profile information and choose how your avatar renders across the header and squad views.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-ds-lg flex flex-col gap-ds-md">
              <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="prof-name" className="block text-body-sm font-semibold text-ink">
                    Full name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full min-w-0 max-w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
                  />
                </div>

                <div className="min-w-0">
                  <label htmlFor="prof-country" className="block text-body-sm font-semibold text-ink">
                    Country
                  </label>
                  <input
                    id="prof-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full min-w-0 max-w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
                  />
                </div>

                <div className="min-w-0">
                  <label htmlFor="prof-role" className="block text-body-sm font-semibold text-ink">
                    Role
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="prof-role"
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
                  <label htmlFor="prof-sport" className="block text-body-sm font-semibold text-ink">
                    Main sport
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="prof-sport"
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

              {/* Avatar Tone & Upload */}
              <div className="rounded-md bg-canvas-soft p-ds-md">
                <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-ink">
                  Avatar badge colour &amp; optional photo file
                </p>
                <div className="mt-ds-sm flex flex-wrap gap-ds-xs">
                  {AVATAR_TONES.map((tone) => {
                    const selected = avatarTone === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAvatarTone(tone.id)}
                        className={`inline-flex min-h-[44px] items-center gap-ds-xs rounded-full border px-ds-sm py-1.5 text-caption font-semibold cursor-pointer ${
                          selected
                            ? 'border-primary bg-blue-soft text-primary'
                            : 'border-hairline bg-canvas text-ink hover:bg-canvas-soft'
                        }`}
                      >
                        <span
                          className="inline-block size-4 rounded-full border border-hairline"
                          style={{ backgroundColor: tone.bg }}
                          aria-hidden="true"
                        />
                        <span>{tone.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-ds-md">
                  <label htmlFor="prof-avatar-upload" className="block text-caption font-semibold text-ink">
                    Upload avatar image (optional — filename stored with profile)
                  </label>
                  <input
                    id="prof-avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUploadPlaceholder}
                    className="mt-1.5 block w-full rounded-[10px] border border-hairline bg-canvas px-ds-sm py-2 text-caption text-ink file:mr-ds-sm file:rounded-full file:border-0 file:bg-blue-soft file:px-ds-sm file:py-1 file:text-caption file:font-semibold file:text-primary"
                  />
                  {avatarCustomLabel && (
                    <p className="m-0 mt-1 text-caption text-ink/80">
                      Selected avatar file: {avatarCustomLabel}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-ds-xl py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save profile'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Security */}
        {activeTab === 'security' && (
          <div id="acc-panel-security" role="tabpanel" aria-labelledby="acc-tab-security" className="pt-ds-xl">
            <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-2">
              <form onSubmit={handleChangePassword} className="flex flex-col gap-ds-md">
                <div>
                  <h3 className="m-0 font-display text-heading-sm text-ink">Change password</h3>
                  <p className="m-0 mt-1 text-body-sm text-ink/80">
                    Updating your password rotates all active device sessions.
                  </p>
                </div>

                {user.authMode === 'demo' && (
                  <div>
                    <label htmlFor="sec-cur-pw" className="block text-body-sm font-semibold text-ink">
                      Current password
                    </label>
                    <input
                      id="sec-cur-pw"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="sec-new-pw" className="block text-body-sm font-semibold text-ink">
                    New password
                  </label>
                  <input
                    id="sec-new-pw"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas-soft px-ds-md text-body text-ink"
                  />
                  <PasswordStrengthMeter password={newPassword} />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-ds-xl py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
                  >
                    {saving ? 'Updating...' : 'Update password'}
                  </button>
                </div>
              </form>

              <div className="flex flex-col gap-ds-md">
                <div>
                  <h3 className="m-0 font-display text-heading-sm text-ink">Active sessions</h3>
                  <p className="m-0 mt-1 text-body-sm text-ink/80">
                    Devices currently authenticated to your personal data wallet.
                  </p>
                </div>

                <ul className="m-0 flex list-none flex-col gap-ds-xs p-0">
                  {user.sessions.map((sess) => (
                    <li
                      key={sess.id}
                      className="rounded-sm border border-hairline bg-canvas-soft p-ds-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="m-0 text-body-sm font-semibold text-ink">{sess.deviceLabel}</p>
                        {sess.isCurrent && (
                          <span className="rounded-full bg-blue-soft px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="m-0 mt-1 font-mono text-caption text-ink/75">
                        {sess.locationLabel} · Active {sess.lastActiveIso.slice(0, 10)}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="pt-ds-xs">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      postAccountAction(
                        { action: 'sign_out_all' },
                        'Signed out of all devices.',
                      )
                    }
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
                  >
                    Sign out all devices
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: My Kit */}
        {activeTab === 'my-kit' && (
          <div id="acc-panel-my-kit" role="tabpanel" aria-labelledby="acc-tab-my-kit" className="pt-ds-xl">
            <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-12">
              <div className="flex flex-col gap-ds-md lg:col-span-7">
                <div>
                  <h3 className="m-0 font-display text-heading-sm text-ink">
                    Registered KINETRA hardware
                  </h3>
                  <p className="m-0 mt-1 text-body-sm text-ink/80">
                    Telemetry readouts on unshipped/pilot preview cards are illustrative.
                  </p>
                </div>

                {user.kits.length === 0 ? (
                  <div className="rounded-md bg-canvas-soft p-ds-lg text-body-sm text-ink/85">
                    No hardware kit registered yet. Enter your serial number on the right to link a vest pod.
                  </div>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-ds-sm p-0">
                    {user.kits.map((kit) => (
                      <li
                        key={kit.id}
                        className="rounded-md border border-hairline bg-canvas-soft p-ds-md"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="m-0 font-display text-body-lg font-bold text-ink">
                              {kit.nickname}
                            </h4>
                            <p className="m-0 font-mono text-caption font-semibold text-primary">
                              Serial: {kit.serialNumber} · Size {kit.size}
                            </p>
                          </div>
                          <span className="rounded-full bg-accent-purple-soft px-ds-xs py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-accent-purple">
                            {kit.status}
                          </span>
                        </div>

                        <dl className="m-0 mt-ds-md grid grid-cols-3 gap-ds-sm border-t border-hairline pt-ds-sm text-caption">
                          <div>
                            <dt className="font-mono uppercase text-ink/70">Firmware</dt>
                            <dd className="m-0 mt-0.5 font-mono font-bold text-ink">
                              {kit.firmwareVersion}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono uppercase text-ink/70">Battery (Illustrative)</dt>
                            <dd className="m-0 mt-0.5 font-mono font-bold text-ink tabular-nums">
                              {kit.batteryPct}%
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono uppercase text-ink/70">Last sync</dt>
                            <dd className="m-0 mt-0.5 font-mono font-bold text-ink tabular-nums">
                              {kit.lastSyncIso.slice(0, 10)}
                            </dd>
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <form
                onSubmit={handleRegisterKit}
                className="flex flex-col gap-ds-md rounded-md bg-canvas-soft p-ds-lg lg:col-span-5"
              >
                <h3 className="m-0 font-display text-heading-sm text-ink">Register a kit</h3>
                <p className="m-0 text-caption text-ink/80">
                  Link a Gen 1 vest pod serial number from the inside back pocket label.
                </p>

                <div>
                  <label htmlFor="kit-serial" className="block text-body-sm font-semibold text-ink">
                    Serial number
                  </label>
                  <input
                    id="kit-serial"
                    type="text"
                    required
                    value={kitSerial}
                    onChange={(e) => setKitSerial(e.target.value)}
                    placeholder="KNT-G1-0921"
                    className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas px-ds-md font-mono text-body text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="kit-nickname" className="block text-body-sm font-semibold text-ink">
                    Kit label (optional)
                  </label>
                  <input
                    id="kit-nickname"
                    type="text"
                    value={kitNickname}
                    onChange={(e) => setKitNickname(e.target.value)}
                    placeholder="Training Vest #2"
                    className="mt-1.5 min-h-[48px] w-full rounded-[14px] border border-hairline bg-canvas px-ds-md text-body text-ink"
                  />
                </div>

                <div className="min-w-0">
                  <label htmlFor="kit-size" className="block text-body-sm font-semibold text-ink">
                    Vest size (placeholder sizing)
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="kit-size"
                      value={kitSize}
                      onChange={(e) => setKitSize(e.target.value as KitSize)}
                      className="min-h-[48px] w-full min-w-0 max-w-full appearance-none rounded-[14px] border border-hairline bg-canvas pl-ds-md pr-10 text-body text-ink"
                    >
                      {KIT_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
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

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-ds-lg py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
                >
                  {saving ? 'Registering...' : 'Register a kit'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 4: Orders */}
        {activeTab === 'orders' && (
          <div id="acc-panel-orders" role="tabpanel" aria-labelledby="acc-tab-orders" className="pt-ds-xl">
            <div className="flex flex-wrap items-center justify-between gap-ds-sm">
              <div>
                <h3 className="m-0 font-display text-heading-sm text-ink">Orders &amp; pre-orders</h3>
                <p className="m-0 mt-1 text-body-sm text-ink/80">
                  Track Gen 1 reservations and open full order details.
                </p>
              </div>
              <a
                href="/shop"
                className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-caption font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
              >
                Reserve another kit
              </a>
            </div>

            {user.orders.length === 0 ? (
              <div className="mt-ds-md rounded-md bg-canvas-soft p-ds-lg text-body-sm text-ink/85">
                No confirmed reservations on file yet. Visit the{' '}
                <a href="/shop" className="font-semibold text-primary underline underline-offset-4">
                  e-shop
                </a>{' '}
                or check your cart to reserve the Gen 1 Complete Kit (EUR 799 incl. VAT).
              </div>
            ) : (
              <ul className="m-0 mt-ds-lg flex list-none flex-col gap-ds-sm p-0">
                {user.orders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-ds-md rounded-md border border-hairline bg-canvas-soft p-ds-lg"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-body-sm font-bold text-primary">
                          #{order.id}
                        </span>
                        <span className="rounded-full bg-blue-soft px-ds-xs py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                          {order.status}
                        </span>
                      </div>
                      <p className="m-0 mt-1 font-display text-body-lg font-bold text-ink">
                        {order.itemName}
                      </p>
                      <p className="m-0 mt-0.5 text-caption text-ink/80">
                        {order.sport} · Size {order.size} · {order.colour} · EUR{' '}
                        {Math.round(order.totalEurCents / 100)} incl. VAT
                      </p>
                    </div>

                    <a
                      href={`/order/${encodeURIComponent(order.id)}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover no-underline"
                    >
                      View order #{order.id} &#8594;
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 5: Data Wallet and Privacy */}
        {activeTab === 'privacy' && (
          <div id="acc-panel-privacy" role="tabpanel" aria-labelledby="acc-tab-privacy" className="pt-ds-xl">
            <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-12">
              <form onSubmit={handleSavePrivacy} className="flex flex-col gap-ds-md lg:col-span-7">
                <div>
                  <h3 className="m-0 font-display text-heading-sm text-ink">
                    Personal Data Wallet — who can see my data
                  </h3>
                  <p className="m-0 mt-1 text-body-sm text-ink/80">
                    GDPR-first athlete data ownership. Decide whether your fused replays and workload insights stay strictly private or shared with your coach or team.
                  </p>
                </div>

                <fieldset className="m-0 flex flex-col gap-ds-xs border-0 p-0">
                  <legend className="sr-only">Who can see my data</legend>
                  {[
                    {
                      value: 'nobody' as VisibilityScope,
                      title: 'Nobody (private data wallet only)',
                      detail: 'Only you can open your body telemetry and first-person video.',
                    },
                    {
                      value: 'coach' as VisibilityScope,
                      title: 'My coach',
                      detail: 'Allow your linked lead coach to view shared match clips and workload insights.',
                    },
                    {
                      value: 'team' as VisibilityScope,
                      title: 'My team',
                      detail: 'Share session summaries with approved coaches, team admins, and squad staff.',
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-ds-sm rounded-md border p-ds-md transition-colors ${
                        visibility === option.value
                          ? 'border-primary bg-blue-soft/65'
                          : 'border-hairline bg-canvas-soft hover:bg-canvas'
                      }`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        value={option.value}
                        checked={visibility === option.value}
                        onChange={() => setVisibility(option.value)}
                        className="mt-1 size-5 shrink-0 accent-primary cursor-pointer"
                      />
                      <div>
                        <span className="block text-body-sm font-bold text-ink">{option.title}</span>
                        <span className="block text-caption text-ink/80">{option.detail}</span>
                      </div>
                    </label>
                  ))}
                </fieldset>

                <label className="flex cursor-pointer items-start gap-ds-xs rounded-sm bg-canvas-soft p-ds-md text-body-sm text-ink">
                  <input
                    type="checkbox"
                    checked={productUpdates}
                    onChange={(e) => setProductUpdates(e.target.checked)}
                    className="mt-1 size-5 shrink-0 accent-primary cursor-pointer"
                  />
                  <span>Receive optional KINETRA product &amp; pilot research updates.</span>
                </label>

                <div className="flex flex-wrap gap-ds-sm">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-ds-xl py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save privacy settings'}
                  </button>

                  <a
                    href="/api/auth/export"
                    download="kinetra-data-wallet-export.json"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-lg py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft no-underline"
                  >
                    Export my data (JSON)
                  </a>
                </div>
              </form>

              {/* Delete My Account Danger Zone */}
              <form
                onSubmit={handleDeleteAccount}
                className="flex flex-col gap-ds-md rounded-md border border-accent-purple/35 bg-accent-purple-soft p-ds-lg lg:col-span-5"
              >
                <div>
                  <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-accent-purple">
                    Irreversible GDPR erasure
                  </p>
                  <h3 className="m-0 mt-1 font-display text-heading-sm text-ink">
                    Delete my account
                  </h3>
                  <p className="m-0 mt-1 text-caption text-ink/85">
                    Clears your profile, paired hardware links, privacy consents, and session cookies. Export your JSON archive above first if you want a copy.
                  </p>
                </div>

                <div>
                  <label htmlFor="delete-confirm" className="block text-caption font-bold text-ink">
                    Type <code className="font-mono">DELETE MY ACCOUNT</code> to confirm
                  </label>
                  <input
                    id="delete-confirm"
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE MY ACCOUNT"
                    className="mt-1.5 min-h-[46px] w-full rounded-[14px] border border-hairline bg-canvas px-ds-md font-mono text-body-sm text-ink"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving || deleteConfirmText.trim() !== 'DELETE MY ACCOUNT'}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-surface-dark px-ds-lg py-2 text-body-sm font-semibold text-on-dark hover:bg-surface-overlay disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  Delete my account
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 6: Notifications */}
        {activeTab === 'notifications' && (
          <div id="acc-panel-notifications" role="tabpanel" aria-labelledby="acc-tab-notifications" className="pt-ds-xl">
            <h3 className="m-0 font-display text-heading-sm text-ink">Notification preferences</h3>
            <p className="m-0 mt-1 text-body-sm text-ink/80">
              Choose which operational and pilot updates KINETRA sends you.
            </p>

            <form onSubmit={handleSaveNotifications} className="mt-ds-lg flex max-w-[620px] flex-col gap-ds-sm">
              {[
                {
                  key: 'pilotMilestones' as const,
                  title: '2027 pilot & validation milestones',
                  detail: 'Updates on pilot club testing, university validation study, and CE/FIFA EPTS progress.',
                },
                {
                  key: 'replaySyncAlerts' as const,
                  title: 'Session sync completed',
                  detail: 'Notify when your Wi-Fi camera video and body metrics finish syncing.',
                },
                {
                  key: 'shareRequests' as const,
                  title: 'Coach & squad share requests',
                  detail: 'Alerts when a coach or team admin requests replay access.',
                },
                {
                  key: 'securityAlerts' as const,
                  title: 'Security & sign-in alerts',
                  detail: 'New device logins, password resets, and guardian approval notices.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-ds-sm rounded-md border border-hairline bg-canvas-soft p-ds-md"
                >
                  <input
                    type="checkbox"
                    checked={notifications[item.key]}
                    onChange={(e) =>
                      setNotifications({ ...notifications, [item.key]: e.target.checked })
                    }
                    className="mt-1 size-5 shrink-0 accent-primary cursor-pointer"
                  />
                  <div>
                    <span className="block text-body-sm font-bold text-ink">{item.title}</span>
                    <span className="block text-caption text-ink/80">{item.detail}</span>
                  </div>
                </label>
              ))}

              <div className="pt-ds-sm">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-ds-xl py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save notification preferences'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
