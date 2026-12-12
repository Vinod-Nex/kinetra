import { useEffect, useState, type ReactElement } from 'react';
import type { PublicAuthUser, UserRole } from '../../lib/authTypes';
import { RoleSwitcher, StatusChip, Skeleton, EmptyState } from './shared';
import ReplayPlayer from './ReplayPlayer';
import {
  generateDemoSessions,
  generateReplaySamples,
  generateMatchEvents,
  generateAIAdvice,
  generateSquad,
  generateScoutShortlist,
  generateSharingGrants,
  generateAuditLog,
  formatClock,
  formatDuration,
  type Session,
  type SquadPlayer,
  type ScoutPlayer,
  type SharingGrant,
  type AuditLogEntry,
} from '../../data/metrics';

interface DashboardShellProps {
  user: PublicAuthUser;
  isDemo: boolean;
  csrfToken?: string;
}

const ATHLETE_NAV = [
  { href: '/dashboard', label: 'Overview', icon: '🏠' },
  { href: '/dashboard/sessions', label: 'Sessions', icon: '📋' },
  { href: '/dashboard/load-trend', label: 'Load Trend', icon: '📈' },
  { href: '/dashboard/devices', label: 'Devices', icon: '📱' },
  { href: '/dashboard/sharing', label: 'Sharing', icon: '🔗' },
];

const COACH_NAV = [
  { href: '/dashboard', label: 'Squad', icon: '👥' },
  { href: '/dashboard/team-workload', label: 'Team Workload', icon: '📊' },
  { href: '/dashboard/shared-replays', label: 'Shared Replays', icon: '🎬' },
  { href: '/dashboard/clip-builder', label: 'Clip Builder', icon: '✂️' },
  { href: '/dashboard/requests', label: 'Requests', icon: '📥' },
];

const SCOUT_NAV = [
  { href: '/dashboard', label: 'Shortlist', icon: '🔍' },
];

function NavItem({ href, label, icon, active, onClick }: { href: string; label: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-ds-sm rounded-md px-ds-md py-ds-sm text-left font-medium transition-colors ${
        active
          ? 'bg-blue-soft text-primary'
          : 'text-ink hover:bg-canvas-soft'
      }`}
      aria-current={active ? 'page' : undefined}
    >
      <span aria-hidden="true">{icon}</span>
      {label}
    </button>
  );
}

function TopBar({
  user,
  isDemo,
  onRoleSwitch,
  sidebarOpen,
  onSidebarToggle,
}: {
  user: PublicAuthUser;
  isDemo: boolean;
  onRoleSwitch?: (role: UserRole) => void;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
}) {
  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-ds-md border-b border-hairline bg-canvas/95 backdrop-blur-md px-ds-md py-ds-sm lg:px-ds-xl lg:py-ds-md">
      <div className="flex items-center gap-ds-md">
        <button
          type="button"
          onClick={onSidebarToggle}
          className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-canvas-soft cursor-pointer"
          aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={sidebarOpen}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {sidebarOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>
        <a href="/dashboard" className="inline-flex items-center gap-ds-xs text-[1.25rem] font-extrabold tracking-tight text-ink no-underline">
          KINETRA<span className="text-primary">.</span>
        </a>
      </div>

      <div className="flex-1 max-w-xl mx-auto hidden lg:block">
        <div className="relative">
          <input
            type="search"
            placeholder="Search sessions, players, metrics…"
            className="w-full min-h-[44px] rounded-full border border-hairline bg-canvas-soft px-ds-lg py-ds-sm pl-10 text-body text-ink placeholder:text-muted focus:border-primary focus:outline-none"
            aria-label="Search dashboard"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>
      </div>

      <div className="flex items-center gap-ds-md">
        <button className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-canvas-soft cursor-pointer" aria-label="Notifications">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span className="absolute -top-1 -right-1 size-4 rounded-full bg-rec flex items-center justify-center text-[10px] font-bold text-white">3</span>
        </button>

        <RoleSwitcher currentRole={user.role} onRoleChange={onRoleSwitch!} isDemo={isDemo} />

        <div className="flex items-center gap-ds-sm">
          <div className="hidden sm:block text-right">
            <p className="font-semibold text-ink">{user.fullName}</p>
            <p className="font-mono text-caption text-muted capitalize">{user.role.toLowerCase()}</p>
          </div>
          <button className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-primary text-on-primary font-bold text-body" aria-label="User menu">
            {getInitials(user.fullName)}
          </button>
        </div>
      </div>
    </header>
  );
}

function Sidebar({
  user,
  navItems,
  activeHref,
  onNavClick,
  open,
  onClose,
}: {
  user: PublicAuthUser;
  navItems: Array<{ href: string; label: string; icon: string }>;
  activeHref: string;
  onNavClick: (href: string) => void;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-surface-dark/50 backdrop-blur-sm lg:hidden transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-hairline bg-canvas shadow-card lg:static lg:z-auto lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-200`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between gap-ds-md border-b border-hairline p-ds-md lg:hidden">
            <span className="font-display text-heading-sm text-ink">KINETRA.</span>
            <button onClick={onClose} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-ink hover:bg-canvas-soft" aria-label="Close navigation"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>

          <nav className="flex-1 overflow-y-auto p-ds-md space-y-ds-xs" aria-label="Dashboard sections">
            {navItems.map(item => (
              <NavItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={activeHref === item.href}
                onClick={() => { onNavClick(item.href); onClose(); }}
              />
            ))}
          </nav>

          <div className="border-t border-hairline p-ds-md">
            <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted mb-2">Account</p>
            <div className="flex items-center gap-ds-sm">
              <div className="size-10 rounded-full bg-primary flex items-center justify-center font-bold text-on-primary">{user.fullName.slice(0,2).toUpperCase()}</div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{user.fullName}</p>
                <p className="truncate font-mono text-caption text-muted capitalize">{user.role.toLowerCase()}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function AthleteOverview({ user }: { user: PublicAuthUser }) {
  const sessions = generateDemoSessions(10);
  const latestSession = sessions[0];
  const nextSessionDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

  return (
    <div className="flex flex-col gap-ds-xl">
      <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">NEXT SESSION</p>
          <p className="mt-1 font-display text-heading-sm text-ink">{nextSessionDate.toLocaleDateString('en-IE', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          <p className="mt-0.5 font-mono text-body-sm text-muted">Training · {user.mainSport}</p>
          <p className="mt-2 font-mono text-caption text-primary">KIT-G1-0482 · 86% battery</p>
        </div>
        <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">LAST SYNC</p>
          <p className="mt-1 font-display text-heading-sm text-ink">{latestSession.date}</p>
          <p className="mt-0.5 font-mono text-body-sm text-muted">{latestSession.sport} · {formatDuration(latestSession.durationSec)}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-soft text-primary border border-primary/30 px-ds-sm py-ds-xxs font-mono text-caption font-semibold uppercase tracking-wider">✓ Synced</p>
        </div>
        <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">THIS WEEK</p>
          <p className="mt-1 font-display text-heading-sm text-ink">3 sessions</p>
          <p className="mt-0.5 font-mono text-body-sm text-muted">24.2 km total</p>
          <p className="mt-2 font-mono text-caption text-primary">Load: 62 (Elevated)</p>
        </div>
        <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">DEVICE STATUS</p>
          <p className="mt-1 font-display text-heading-sm text-ink">KIT-G1-0482</p>
          <p className="mt-0.5 font-mono text-body-sm text-muted">Firmware v0.9.4-pilot</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-soft text-primary border border-primary/30 px-ds-sm py-ds-xxs font-mono text-caption font-semibold uppercase tracking-wider">✓ Connected</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">PEAK SPEED</p>
          <p className="mt-1 font-mono text-[2.5rem] font-bold text-ink tabular-nums text-primary">27.4</p>
          <p className="font-mono text-caption font-semibold text-primary">km/h</p>
        </div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">DISTANCE</p>
          <p className="mt-1 font-mono text-[2.5rem] font-bold text-ink tabular-nums text-primary">8.3</p>
          <p className="font-mono text-caption font-semibold text-primary">km</p>
        </div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">HEART RATE</p>
          <p className="mt-1 font-mono text-[2.5rem] font-bold text-ink tabular-nums" style={{ color: '#964ac0' }}>176</p>
          <p className="font-mono text-caption font-semibold" style={{ color: '#964ac0' }}>bpm</p>
        </div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl">
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">LOAD INDEX</p>
          <p className="mt-1 font-mono text-[2.5rem] font-bold text-ink tabular-nums text-accent-purple">78</p>
          <p className="font-mono text-caption font-semibold text-accent-purple">/100</p>
        </div>
      </div>

      <section aria-labelledby="recent-sessions-heading">
        <div className="flex items-center justify-between gap-ds-md mb-ds-md">
          <h2 id="recent-sessions-heading" className="font-display text-heading-md text-ink">Recent Sessions</h2>
          <a href="/dashboard/sessions" className="inline-flex items-center gap-ds-xs font-mono text-caption font-semibold uppercase tracking-wider text-primary hover:underline">View all →</a>
        </div>
        <div className="rounded-lg border border-hairline overflow-hidden">
          {sessions.slice(0, 5).map((session, i) => (
            <div key={session.id} className={`flex items-center justify-between gap-ds-md px-ds-lg py-ds-md ${i % 2 === 0 ? 'bg-canvas' : 'bg-canvas-soft'} border-b border-hairline/50 last:border-b-0`}>
              <div className="flex items-center gap-ds-md min-w-0">
                <div className="size-12 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary">#{i + 1}</div>
                <div>
                  <p className="font-semibold text-ink">{session.date}</p>
                  <p className="font-mono text-caption text-muted">{session.sport} · {formatDuration(session.durationSec)} · {session.distanceKm} km</p>
                </div>
              </div>
              <div className="flex items-center gap-ds-md shrink-0">
                <div className="text-right">
                  <p className="font-mono text-body font-bold text-ink">{session.topSpeedKmh} km/h</p>
                  <p className="font-mono text-caption text-muted">Top speed</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-body font-bold text-ink">{session.avgHeartRateBpm} bpm</p>
                  <p className="font-mono text-caption text-muted">Avg HR</p>
                </div>
                <StatusChip status={session.loadIndex > 70 ? 'high' : session.loadIndex > 40 ? 'elevated' : 'balanced'} size="sm" />
                <a href={`/dashboard/session/${session.id}`} className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-blue-soft hover:text-primary cursor-pointer" aria-label="View session replay"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="3"/></svg></a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function AthleteSessions() {
  const sessions = generateDemoSessions(12);
  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'distance' | 'speed' | 'load'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = sessions
    .filter(s => sportFilter === 'all' || s.sport === sportFilter)
    .filter(s => search === '' || s.date.includes(search) || s.sport.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av: number | string = a[sortBy];
      let bv: number | string = b[sortBy];
      if (sortBy === 'date') { av = new Date(av).getTime(); bv = new Date(bv).getTime(); }
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

  return (
    <div className="flex flex-col gap-ds-lg">
      <div className="flex flex-wrap items-center justify-between gap-ds-md">
        <h2 className="font-display text-heading-md text-ink">All Sessions</h2>
        <div className="flex flex-wrap gap-ds-sm">
          <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} className="min-h-[44px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary">
            <option value="all">All Sports</option>
            <option value="Football">Football</option>
            <option value="Basketball">Basketball</option>
            <option value="Rugby">Rugby</option>
          </select>
          <input type="search" placeholder="Search date, sport…" value={search} onChange={e => setSearch(e.target.value)} className="min-h-[44px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink placeholder:text-muted focus:border-primary min-w-[200px]" />
        </div>
      </div>

      <DataTable
        columns={[
          { key: 'date', header: 'Date', render: r => <span className="font-mono text-body-sm font-semibold text-ink">{r.date}</span>, sortable: true },
          { key: 'sport', header: 'Sport', render: r => <span className="text-body-sm text-ink">{r.sport}</span>, sortable: true },
          { key: 'durationSec', header: 'Duration', render: r => <span className="font-mono text-body-sm text-ink">{formatDuration(r.durationSec)}</span>, sortable: true },
          { key: 'distanceKm', header: 'Distance', render: r => <span className="font-mono text-body-sm font-bold text-ink tabular-nums">{r.distanceKm} km</span>, sortable: true },
          { key: 'topSpeedKmh', header: 'Top Speed', render: r => <span className="font-mono text-body-sm font-bold text-primary tabular-nums">{r.topSpeedKmh} km/h</span>, sortable: true },
          { key: 'avgHeartRateBpm', header: 'Avg HR', render: r => <span className="font-mono text-body-sm text-ink tabular-nums" style={{ color: '#964ac0' }}>{r.avgHeartRateBpm} bpm</span>, sortable: true },
          { key: 'loadIndex', header: 'Load', render: r => <StatusChip status={r.loadIndex > 70 ? 'high' : r.loadIndex > 40 ? 'elevated' : 'balanced'} />, sortable: true },
        ]}
        data={filtered}
        keyExtractor={r => r.id}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={key => setSortBy(prev => prev === key ? (sortDir === 'asc' ? 'desc' : 'asc') : (setSortDir('asc'), key))}
        onRowClick={r => window.location.href = `/dashboard/session/${r.id}`}
        mobileCardRender={r => (
          <div className="flex flex-col gap-ds-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">{r.date}</span>
              <StatusChip status={r.loadIndex > 70 ? 'high' : r.loadIndex > 40 ? 'elevated' : 'balanced'} />
            </div>
            <div className="grid grid-cols-2 gap-ds-sm text-body-sm">
              <div><span className="font-semibold text-ink">{r.sport}</span> <span className="text-muted">{formatDuration(r.durationSec)}</span></div>
              <div><span className="font-semibold text-ink">{r.distanceKm} km</span> <span className="text-muted">{r.topSpeedKmh} km/h</span></div>
              <div><span className="font-semibold" style={{ color: '#964ac0' }}>{r.avgHeartRateBpm} bpm</span> <span className="text-muted">Avg HR</span></div>
              <div><span className="font-semibold text-ink">{r.loadIndex}/100</span> <span className="text-muted">Load</span></div>
            </div>
            <a href={`/dashboard/session/${r.id}`} className="mt-ds-xs inline-flex items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover">View Replay</a>
          </div>
        )}
        emptyState={{
          title: 'No sessions yet',
          description: 'Complete a session with your KINETRA kit to see it here.',
          action: { label: 'Configure your kit', href: '/shop' },
        }}
      />
    </div>
  );
}

function AthleteSessionDetail({ user }: { user: PublicAuthUser }) {
  const sessionId = 'sess-001';
  const samples = generateReplaySamples(sessionId);
  const events = generateMatchEvents(sessionId);
  const advice = generateAIAdvice(sessionId);
  const session = generateDemoSessions(1)[0];

  return (
    <div className="flex flex-col gap-ds-xl">
      <div className="flex flex-wrap items-center justify-between gap-ds-md">
        <div>
          <p className="font-mono text-caption font-bold uppercase tracking-wider text-primary">SESSION DETAIL</p>
          <h2 className="font-display text-heading-lg text-ink">{session.date} · {session.sport}</h2>
        </div>
        <div className="flex flex-wrap gap-ds-sm">
          <a href={`/dashboard/session/${sessionId}/csv`} download className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-lg py-ds-sm text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft">↓ CSV</a>
          <button onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-lg py-ds-sm text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft">🖨 Print</button>
          <button className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover">Share</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-4 mb-ds-lg">
        <div className="rounded-sm border border-hairline bg-canvas p-ds-lg"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Duration</p><p className="mt-1 font-display text-heading-sm text-ink">{formatDuration(session.durationSec)}</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-lg"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Distance</p><p className="mt-1 font-display text-heading-sm text-ink">{session.distanceKm} km</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-lg"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Top Speed</p><p className="mt-1 font-display text-heading-sm text-ink text-primary">{session.topSpeedKmh} km/h</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-lg"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Load</p><p className="mt-1 font-display text-heading-sm text-ink">{session.loadIndex}/100</p></div>
      </div>

      <ReplayPlayer
        sessionId={sessionId}
        samples={samples}
        events={events}
        advice={advice}
        isDemo={true}
      />
    </div>
  );
}

function AthleteLoadTrend() {
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (7 - i) * 7);
    return {
      week: `W${String(i + 1).padStart(2, '0')}`,
      date: date.toISOString().split('T')[0],
      load: Math.round(40 + Math.sin(i * 0.8) * 25 + Math.random() * 10),
    };
  });

  return (
    <div className="flex flex-col gap-ds-lg">
      <h2 className="font-display text-heading-md text-ink">8-Week Load Trend</h2>
      <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
        <div className="aspect-[16/9] w-full">
          <canvas id="load-trend-chart" className="w-full h-full" aria-label="Weekly load index trend chart" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-ds-sm sm:grid-cols-3">
        {weeks.map((w, i) => (
          <div key={w.week} className="rounded-sm border border-hairline bg-canvas p-ds-md">
            <p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">{w.week}</p>
            <p className="mt-1 font-display text-heading-sm text-ink">{w.load}/100</p>
            <StatusChip status={w.load > 70 ? 'high' : w.load > 40 ? 'elevated' : 'balanced'} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AthleteDevices({ user }: { user: PublicAuthUser }) {
  return (
    <div className="flex flex-col gap-ds-lg">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-heading-md text-ink">My Devices</h2>
        <a href="/setup" className="inline-flex items-center gap-ds-xs font-mono text-caption font-semibold uppercase tracking-wider text-primary hover:underline">Pair new device →</a>
      </div>
      {user.kits.map(kit => (
        <div key={kit.id} className="rounded-lg border border-hairline bg-canvas p-ds-lg">
          <div className="flex flex-wrap items-center justify-between gap-ds-md">
            <div className="flex items-center gap-ds-md">
              <div className="size-16 rounded-lg bg-blue-soft flex items-center justify-center font-bold text-primary text-2xl">📱</div>
              <div>
                <p className="font-display text-heading-sm text-ink">{kit.nickname}</p>
                <p className="font-mono text-caption text-muted">{kit.serialNumber} · Size {kit.size}</p>
              </div>
            </div>
            <div className="flex items-center gap-ds-md shrink-0">
              <div className="text-right">
                <p className="font-mono text-body font-bold text-ink">{kit.batteryPct}%</p>
                <p className="font-mono text-caption text-muted">Battery</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-body font-bold text-ink">{kit.firmwareVersion}</p>
                <p className="font-mono text-caption text-muted">Firmware</p>
              </div>
              <StatusChip status={kit.status === 'Pilot unit' ? 'pending' : kit.status === 'Active' ? 'completed' : 'pending'} />
            </div>
          </div>
          <div className="mt-ds-md pt-ds-md border-t border-hairline flex flex-wrap items-center justify-between gap-ds-sm">
            <p className="font-mono text-caption text-muted">Last sync: {new Date(kit.lastSyncIso).toLocaleString('en-IE')}</p>
            <a href="/setup" className="inline-flex min-h-[40px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-md py-ds-xs text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft">Manage</a>
          </div>
        </div>
      ))}
    </div>
  );
}

function AthleteSharing() {
  const grants = generateSharingGrants();
  const auditLog = generateAuditLog();

  return (
    <div className="flex flex-col gap-ds-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-heading-md text-ink">Sharing Settings</h2>
        <button className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover">+ Grant access</button>
      </div>

      <section aria-labelledby="grants-heading" className="space-y-ds-md">
        <h3 id="grants-heading" className="font-display text-heading-sm text-ink">Active Grants</h3>
        {grants.map(grant => (
          <div key={grant.id} className="rounded-lg border border-hairline bg-canvas p-ds-lg">
            <div className="flex flex-wrap items-center justify-between gap-ds-md">
              <div className="flex items-center gap-ds-md">
                <div className="size-12 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary">{grant.granteeRole === 'coach' ? '👨‍🏫' : grant.granteeRole === 'scout' ? '🔍' : '👥'}</div>
                <div>
                  <p className="font-semibold text-ink">{grant.granteeName}</p>
                  <p className="font-mono text-caption text-muted capitalize">{grant.granteeRole} · {grant.granteeType}</p>
                </div>
              </div>
              <div className="flex items-center gap-ds-sm shrink-0">
                <div className="flex flex-wrap gap-ds-xs">
                  {grant.permissions.map(p => (
                    <span key={p} className="inline-flex items-center gap-1 rounded-full bg-canvas-soft px-ds-sm py-ds-xxs font-mono text-[10px] font-semibold text-ink">{p.replace('_', ' ')}</span>
                  ))}
                </div>
                <button className="inline-flex min-h-[36px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-sm py-ds-xs font-mono text-caption font-semibold text-muted hover:text-red-600 hover:border-red-300 cursor-pointer" aria-label={`Revoke access for ${grant.granteeName}`}>Revoke</button>
              </div>
            </div>
            <p className="mt-ds-sm font-mono text-caption text-muted">Granted {new Date(grant.grantedAt).toLocaleDateString('en-IE')}{grant.revokedAt ? ` · Revoked {new Date(grant.revokedAt).toLocaleDateString('en-IE')}` : ''}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="audit-heading">
        <h3 id="audit-heading" className="font-display text-heading-sm text-ink mb-ds-md">Audit Log</h3>
        <DataTable
          columns={[
            { key: 'timestamp', header: 'When', render: r => <span className="font-mono text-body-sm text-ink">{new Date(r.timestamp).toLocaleString('en-IE')}</span>, sortable: true },
            { key: 'viewerName', header: 'Who', render: r => <span className="text-body-sm text-ink">{r.viewerName}</span>, sortable: true },
            { key: 'viewerRole', header: 'Role', render: r => <span className="font-mono text-caption uppercase tracking-wider text-muted">{r.viewerRole}</span> },
            { key: 'resourceType', header: 'What', render: r => <span className="text-body-sm text-ink capitalize">{r.resourceType}</span> },
            { key: 'resourceId', header: 'Resource', render: r => <span className="font-mono text-body-sm text-ink">{r.resourceId}</span> },
            { key: 'action', header: 'Action', render: r => <span className="font-mono text-caption font-semibold uppercase tracking-wider text-primary">{r.action}</span> },
          ]}
          data={auditLog}
          keyExtractor={r => r.id}
          emptyState={{ title: 'No audit entries', description: 'Access logs will appear here.' }}
        />
      </section>
    </div>
  );
}

function CoachSquad() {
  const squad = generateSquad(20);
  const [sortBy, setSortBy] = useState<'name' | 'lastSession' | 'distance' | 'speed' | 'hr' | 'load'>('load');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterSport, setFilterSport] = useState('all');
  const [filterLoad, setFilterLoad] = useState('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filtered = squad
    .filter(p => filterSport === 'all' || p.lastSession.includes(filterSport)) // simplified
    .filter(p => filterLoad === 'all' || p.loadStatus === filterLoad)
    .sort((a, b) => {
      let av = a[sortBy];
      let bv = b[sortBy];
      if (typeof av === 'string') { av = av.localeCompare(bv); } else { av = av - bv; }
      return sortDir === 'asc' ? av : -av;
    });

  const toggleCompare = (id: string) => {
    setCompareIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev.slice(-1), id]);
  };

  return (
    <div className="flex flex-col gap-ds-lg">
      <div className="flex flex-wrap items-center justify-between gap-ds-md">
        <h2 className="font-display text-heading-md text-ink">Squad Overview</h2>
        <div className="flex flex-wrap gap-ds-sm">
          <select value={filterLoad} onChange={e => setFilterLoad(e.target.value)} className="min-h-[44px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary">
            <option value="all">All Load</option>
            <option value="balanced">Balanced</option>
            <option value="elevated">Elevated</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {compareIds.length === 2 && (
        <div className="rounded-lg border border-primary bg-blue-soft p-ds-lg">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-heading-sm text-ink">Compare Players</h3>
            <button onClick={() => setCompareIds([])} className="inline-flex items-center gap-ds-xs font-mono text-caption font-semibold text-primary hover:underline">Clear</button>
          </div>
          <div className="mt-ds-md grid grid-cols-1 gap-ds-md sm:grid-cols-2">
            {compareIds.map(id => {
              const p = squad.find(x => x.id === id)!;
              return (
                <div key={p.id} className="rounded-lg border border-hairline bg-canvas p-ds-lg">
                  <p className="font-display text-heading-sm text-ink">{p.name}</p>
                  <div className="mt-ds-md grid grid-cols-3 gap-ds-md text-center">
                    <div><p className="font-mono text-[1.5rem] font-bold text-primary">{p.topSpeedKmh}</p><p className="font-mono text-caption text-muted">Top Speed</p></div>
                    <div><p className="font-mono text-[1.5rem] font-bold" style={{ color: '#964ac0' }}>{p.avgHeartRateBpm}</p><p className="font-mono text-caption text-muted">Avg HR</p></div>
                    <div><p className="font-mono text-[1.5rem] font-bold text-accent-purple">{p.loadIndex}</p><p className="font-mono text-caption text-muted">Load</p></div>
                  </div>
                  <StatusChip status={p.loadStatus} className="mt-ds-md w-fit mx-auto" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <DataTable
        columns={[
          { key: 'name', header: 'Player', render: r => (
            <div className="flex items-center gap-ds-sm">
              <span className="size-8 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary text-sm">{r.name.split(' ').map(n => n[0]).join('')}</span>
              <div>
                <p className="font-semibold text-ink">{r.name}</p>
                <p className="font-mono text-caption text-muted capitalize">{r.role}</p>
              </div>
            </div>
          ), sortable: true },
          { key: 'lastSession', header: 'Last Session', render: r => <span className="font-mono text-body-sm text-ink">{r.lastSession}</span>, sortable: true },
          { key: 'distanceKm', header: 'Distance', render: r => <span className="font-mono text-body-sm font-bold text-ink tabular-nums">{r.distanceKm} km</span>, sortable: true },
          { key: 'topSpeedKmh', header: 'Top Speed', render: r => <span className="font-mono text-body-sm font-bold text-primary tabular-nums">{r.topSpeedKmh} km/h</span>, sortable: true },
          { key: 'avgHeartRateBpm', header: 'Avg HR', render: r => <span className="font-mono text-body-sm tabular-nums" style={{ color: '#964ac0' }}>{r.avgHeartRateBpm} bpm</span>, sortable: true },
          { key: 'loadIndex', header: 'Load', render: r => <span className="font-mono text-body-sm font-bold text-ink tabular-nums">{r.loadIndex}/100</span>, sortable: true },
          { key: 'loadStatus', header: 'Status', render: r => <StatusChip status={r.loadStatus} /> },
          { key: 'sharing', header: 'Sharing', render: r => (
            <button
              onClick={() => toggleCompare(r.id)}
              className={`inline-flex items-center gap-1 rounded-full px-ds-sm py-ds-xxs font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                compareIds.includes(r.id)
                  ? 'bg-primary text-on-primary'
                  : 'bg-canvas-soft text-ink hover:bg-blue-soft'
              }`}
              aria-pressed={compareIds.includes(r.id)}
            >
              {compareIds.includes(r.id) ? '✓ Compare' : '+ Compare'}
            </button>
          )},
        ]}
        data={filtered}
        keyExtractor={r => r.id}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={key => setSortBy(prev => prev === key ? (sortDir === 'asc' ? 'desc' : 'asc') : (setSortDir('asc'), key))}
        mobileCardRender={r => (
          <div className="flex flex-col gap-ds-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-ds-sm">
                <span className="size-8 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary text-sm">{r.name.split(' ').map(n => n[0]).join('')}</span>
                <div>
                  <p className="font-semibold text-ink">{r.name}</p>
                  <p className="font-mono text-caption text-muted capitalize">{r.role}</p>
                </div>
              </div>
              <StatusChip status={r.loadStatus} />
            </div>
            <div className="grid grid-cols-3 gap-ds-sm text-body-sm">
              <div><span className="font-semibold text-ink">{r.distanceKm} km</span> <span className="text-muted">Distance</span></div>
              <div><span className="font-semibold text-primary">{r.topSpeedKmh} km/h</span> <span className="text-muted">Top Speed</span></div>
              <div><span className="font-semibold" style={{ color: '#964ac0' }}>{r.avgHeartRateBpm} bpm</span> <span className="text-muted">Avg HR</span></div>
              <div className="col-span-3"><span className="font-semibold text-ink">{r.loadIndex}/100</span> <span className="text-muted">Load</span></div>
            </div>
            <button
              onClick={() => toggleCompare(r.id)}
              className={`mt-ds-xs inline-flex items-center justify-center rounded-full px-ds-sm py-ds-xxs font-mono text-[10px] font-bold uppercase tracking-wider ${
                compareIds.includes(r.id)
                  ? 'bg-primary text-on-primary'
                  : 'bg-canvas-soft text-ink hover:bg-blue-soft'
              }`}
            >
              {compareIds.includes(r.id) ? '✓ In Compare' : '+ Add to Compare'}
            </button>
          </div>
        )}
        emptyState={{ title: 'No players match filters', description: 'Adjust filters or wait for athletes to share data.' }}
      />
    </div>
  );
}

function CoachTeamWorkload() {
  const squad = generateSquad(18);
  const weeks = Array.from({ length: 8 }, (_, i) => `W${String(i + 1).padStart(2, '0')}`);
  const data = squad.slice(0, 12).map(p => ({
    name: p.name,
    loads: Array.from({ length: 8 }, () => Math.round(30 + Math.random() * 50)),
  }));

  return (
    <div className="flex flex-col gap-ds-lg">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-heading-md text-ink">Team Workload (8 Weeks)</h2>
        <div className="flex items-center gap-ds-sm">
          <label className="inline-flex items-center gap-ds-xs font-mono text-caption text-muted">
            <input type="checkbox" className="size-4 accent-primary" /> Relative to baseline
          </label>
        </div>
      </div>
      <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
        <div className="aspect-[16/9] w-full">
          <canvas id="team-workload-chart" className="w-full h-full" aria-label="Team workload stacked area chart" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-ds-sm sm:grid-cols-2 lg:grid-cols-4">
        {data.slice(0, 4).map((p, i) => (
          <div key={p.name} className="rounded-sm border border-hairline bg-canvas p-ds-md">
            <p className="font-semibold text-ink">{p.name}</p>
            <p className="mt-1 font-mono text-caption text-muted">Avg load: {Math.round(p.loads.reduce((a,b)=>a+b,0)/p.loads.length)}/100</p>
            <StatusChip status={p.loads.some(l => l > 70) ? 'high' : p.loads.some(l => l > 40) ? 'elevated' : 'balanced'} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CoachSharedReplays() {
  const sessions = generateDemoSessions(8);
  return (
    <div className="flex flex-col gap-ds-lg">
      <h2 className="font-display text-heading-md text-ink">Shared Replays</h2>
      <DataTable
        columns={[
          { key: 'player', header: 'Player', render: r => <span className="font-semibold text-ink">{r.name || 'Alex Anderson'}</span> },
          { key: 'date', header: 'Date', render: r => <span className="font-mono text-body-sm text-ink">{r.date}</span> },
          { key: 'sport', header: 'Sport', render: r => <span className="text-body-sm text-ink">{r.sport}</span> },
          { key: 'sharedAt', header: 'Shared', render: r => <span className="font-mono text-body-sm text-muted">{new Date(Date.now() - Math.random()*7*24*60*60*1000).toLocaleDateString('en-IE')}</span> },
          { key: 'actions', header: 'Actions', render: () => (
            <div className="flex items-center gap-ds-sm">
              <a href="/dashboard/session/sess-001" className="inline-flex min-h-[36px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-md py-ds-xs text-caption font-semibold text-ink hover:bg-blue-soft hover:text-primary cursor-pointer">View</a>
              <button className="inline-flex min-h-[36px] items-center gap-ds-xs rounded-full bg-primary px-ds-md py-ds-xs text-caption font-semibold text-on-primary hover:bg-primary-hover cursor-pointer">Build Clip</button>
            </div>
          )},
        ]}
        data={sessions.map(s => ({ ...s, name: 'Alex Anderson' }))}
        keyExtractor={r => r.id}
        emptyState={{ title: 'No shared replays', description: 'Athletes who grant you access will appear here.' }}
      />
    </div>
  );
}

function CoachClipBuilder() {
  return (
    <div className="flex flex-col gap-ds-lg">
      <h2 className="font-display text-heading-md text-ink">Clip Builder</h2>
      <div className="rounded-lg border border-hairline bg-canvas p-ds-lg">
        <div className="mb-ds-lg">
          <label className="block font-mono text-caption font-bold uppercase tracking-wider text-ink mb-ds-xs">Select Replay</label>
          <select className="w-full min-h-[44px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary">
            <option value="">Choose a shared session…</option>
            <option value="sess-001">Alex Anderson · Football · 2026-12-08</option>
            <option value="sess-002">Jordan Bennett · Rugby · 2026-12-05</option>
          </select>
        </div>
        <div className="mb-ds-lg">
          <label className="block font-mono text-caption font-bold uppercase tracking-wider text-ink mb-ds-xs">Timeline</label>
          <div className="rounded-lg border border-hairline bg-canvas-soft p-ds-lg aspect-[16/9] flex items-center justify-center text-muted">ReplayPlayer (read-only) with range selector</div>
        </div>
        <div className="mb-ds-lg">
          <label className="block font-mono text-caption font-bold uppercase tracking-wider text-ink mb-ds-xs">Coaching Note</label>
          <textarea className="w-full min-h-[100px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink placeholder:text-muted focus:border-primary" placeholder="Add your coaching observation…" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-ds-md">
          <div>
            <label className="block font-mono text-caption font-bold uppercase tracking-wider text-ink mb-ds-xs">Send To</label>
            <select className="min-w-[200px] min-h-[44px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary">
              <option value="">Select player…</option>
              <option value="player-001">Alex Anderson</option>
              <option value="player-002">Jordan Bennett</option>
            </select>
          </div>
          <button className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover">Save Clip & Send</button>
        </div>
      </div>
    </div>
  );
}

function CoachRequests() {
  return (
    <div className="flex flex-col gap-ds-lg">
      <h2 className="font-display text-heading-md text-ink">Access Requests</h2>
      <section aria-labelledby="incoming-heading" className="space-y-ds-md">
        <h3 id="incoming-heading" className="font-display text-heading-sm text-ink">Incoming</h3>
        <DataTable
          columns={[
            { key: 'player', header: 'Player', render: r => <span className="font-semibold text-ink">{r.name}</span> },
            { key: 'requested', header: 'Requested Access', render: r => <span className="text-body-sm text-ink">{r.access}</span> },
            { key: 'at', header: 'Requested At', render: r => <span className="font-mono text-body-sm text-muted">{r.at}</span> },
            { key: 'actions', header: 'Actions', render: () => (
              <div className="flex gap-ds-sm">
                <button className="inline-flex min-h-[36px] items-center justify-center rounded-full bg-primary px-ds-md py-ds-xs text-caption font-semibold text-on-primary hover:bg-primary-hover">Approve</button>
                <button className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-md py-ds-xs text-caption font-semibold text-ink hover:bg-canvas-soft">Deny</button>
              </div>
            )},
          ]}
          data={[
            { id: 1, name: 'Taylor Carter', access: 'View replays & metrics', at: '2026-12-08 14:30' },
            { id: 2, name: 'Morgan Ellis', access: 'View sessions only', at: '2026-12-07 09:15' },
          ]}
          keyExtractor={r => String(r.id)}
          emptyState={{ title: 'No incoming requests', description: 'Players can request access from their sharing settings.' }}
        />
      </section>

      <section aria-labelledby="outgoing-heading" className="space-y-ds-md">
        <h3 id="outgoing-heading" className="font-display text-heading-sm text-ink">Outgoing</h3>
        <DataTable
          columns={[
            { key: 'player', header: 'Player', render: r => <span className="font-semibold text-ink">{r.name}</span> },
            { key: 'requested', header: 'Requested', render: r => <span className="text-body-sm text-ink">{r.access}</span> },
            { key: 'at', header: 'Sent At', render: r => <span className="font-mono text-body-sm text-muted">{r.at}</span> },
            { key: 'status', header: 'Status', render: r => <StatusChip status={r.status} /> },
          ]}
          data={[
            { id: 1, name: 'Casey Foster', access: 'View replays', at: '2026-12-06 11:00', status: 'pending' as const },
          ]}
          keyExtractor={r => String(r.id)}
          emptyState={{ title: 'No outgoing requests', description: 'Request access from players to view their data.' }}
        />
      </section>
    </div>
  );
}

function ScoutShortlist() {
  const shortlist = generateScoutShortlist(15);
  const [filters, setFilters] = useState({
    sport: [] as string[],
    position: [] as string[],
    ageBand: [] as string[],
    country: [] as string[],
  });

  const allPositions = Array.from(new Set(shortlist.map(p => p.position)));
  const allCountries = Array.from(new Set(shortlist.map(p => p.country)));
  const ageBands = ['16-18', '19-22', '23-26', '27+'];

  const filtered = shortlist.filter(p => {
    if (filters.sport.length && !filters.sport.includes(p.sport)) return false;
    if (filters.position.length && !filters.position.includes(p.position)) return false;
    if (filters.country.length && !filters.country.includes(p.country)) return false;
    if (filters.ageBand.length) {
      const band = p.age <= 18 ? '16-18' : p.age <= 22 ? '19-22' : p.age <= 26 ? '23-26' : '27+';
      if (!filters.ageBand.includes(band)) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-ds-lg">
      <div className="flex flex-wrap items-center justify-between gap-ds-md">
        <h2 className="font-display text-heading-md text-ink">Scout Shortlist</h2>
        <div className="flex flex-wrap gap-ds-sm">
          <select multiple value={filters.sport} onChange={e => setFilters(prev => ({ ...prev, sport: Array.from(e.target.selectedOptions, o => o.value) }))} className="min-h-[44px] min-w-[160px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary" aria-label="Filter by sport">
            <option value="Football">Football</option>
            <option value="Basketball">Basketball</option>
            <option value="Rugby">Rugby</option>
          </select>
          <select multiple value={filters.position} onChange={e => setFilters(prev => ({ ...prev, position: Array.from(e.target.selectedOptions, o => o.value) }))} className="min-h-[44px] min-w-[160px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary" aria-label="Filter by position">
            {allPositions.map(pos => <option key={pos} value={pos}>{pos}</option>)}
          </select>
          <select multiple value={filters.ageBand} onChange={e => setFilters(prev => ({ ...prev, ageBand: Array.from(e.target.selectedOptions, o => o.value) }))} className="min-h-[44px] min-w-[140px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary" aria-label="Filter by age band">
            {ageBands.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select multiple value={filters.country} onChange={e => setFilters(prev => ({ ...prev, country: Array.from(e.target.selectedOptions, o => o.value) }))} className="min-h-[44px] min-w-[160px] rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-body text-ink focus:border-primary" aria-label="Filter by country">
            {allCountries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No players match your filters"
          description="Adjust criteria or wait for athletes to share profiles."
          action={{ label: 'Clear filters', href: '/dashboard', variant: 'secondary' }}
        />
      ) : (
        <CardGrid
          items={filtered}
          columns={{ base: 1, sm: 2, lg: 3, xl: 4 }}
          gap="md"
          renderItem={p => (
            <div className="rounded-lg border border-hairline bg-canvas p-ds-lg flex flex-col">
              <div className="flex items-start justify-between gap-ds-sm">
                <div className="flex items-center gap-ds-sm">
                  <div className="size-12 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary">{p.name.split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="font-mono text-caption text-muted">{p.sport} · {p.position} · Age {p.age} · {p.country}</p>
                  </div>
                </div>
                {p.sharingProfile && <StatusChip status="completed" size="sm" />}
              </div>
              <div className="mt-ds-md grid grid-cols-3 gap-ds-md text-center">
                <div><p className="font-mono text-[1.5rem] font-bold text-primary">{p.metrics.topSpeed}</p><p className="font-mono text-caption text-muted">Top Speed</p></div>
                <div><p className="font-mono text-[1.5rem] font-bold text-primary">{p.metrics.avgDistance}</p><p className="font-mono text-caption text-muted">Avg Distance</p></div>
                <div><p className="font-mono text-[1.5rem] font-bold text-accent-purple">{p.metrics.avgLoad}</p><p className="font-mono text-caption text-muted">Avg Load</p></div>
              </div>
              <div className="mt-ds-md flex gap-ds-sm">
                <button className="flex-1 inline-flex min-h-[44px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-md py-ds-sm text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft">View Highlights</button>
                <button className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover">Request Contact</button>
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}

function ScoutPlayerProfile() {
  const player = generateScoutShortlist(1)[0];
  return (
    <div className="flex flex-col gap-ds-xl">
      <div className="flex flex-wrap items-center justify-between gap-ds-md">
        <div className="flex items-center gap-ds-md">
          <div className="size-20 rounded-full bg-blue-soft flex items-center justify-center font-bold text-primary text-3xl">{player.name.split(' ').map(n => n[0]).join('')}</div>
          <div>
            <h2 className="font-display text-heading-xl text-ink">{player.name}</h2>
            <p className="font-mono text-caption text-muted">{player.sport} · {player.position} · Age {player.age} · {player.country}</p>
          </div>
        </div>
        <button className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover">Request Contact</button>
      </div>

      <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-4">
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Top Speed</p><p className="mt-1 font-display text-heading-sm text-ink text-primary">{player.metrics.topSpeed} km/h</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Avg Distance</p><p className="mt-1 font-display text-heading-sm text-ink text-primary">{player.metrics.avgDistance} km</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Avg Load</p><p className="mt-1 font-display text-heading-sm text-ink text-accent-purple">{player.metrics.avgLoad}/100</p></div>
        <div className="rounded-sm border border-hairline bg-canvas p-ds-xl"><p className="font-mono text-caption font-bold uppercase tracking-wider text-muted">Last Active</p><p className="mt-1 font-display text-heading-sm text-ink">{player.lastActive}</p></div>
      </div>

      <section aria-labelledby="highlights-heading">
        <h3 id="highlights-heading" className="font-display text-heading-md text-ink mb-ds-md">Highlights Reel</h3>
        <div className="space-y-ds-md">
          {player.highlightsReel.map((sessionId, i) => (
            <div key={sessionId} className="rounded-lg border border-hairline bg-canvas p-ds-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-ink">Session {sessionId}</p>
                  <p className="font-mono text-caption text-muted">Shared replay available</p>
                </div>
                <a href={`/dashboard/session/${sessionId}`} className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover">View Replay</a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function DashboardShell({ user, isDemo, csrfToken = '' }: DashboardShellProps): ReactElement {
  const [activeHref, setActiveHref] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/dashboard',
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setActiveHref(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navItems = user.role === 'Athlete' ? ATHLETE_NAV : user.role === 'Coach' || user.role === 'Club admin' ? COACH_NAV : SCOUT_NAV;

  const handleNavClick = (href: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== href) {
      window.history.pushState({}, '', href);
    }
    setActiveHref(href);
    setSidebarOpen(false);
  };

  const handleRoleSwitch = (role: UserRole) => {
    fetch('/api/auth/switch-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ role, csrfToken }),
    })
      .then((res) => (res.ok ? window.location.reload() : undefined))
      .catch(() => undefined);
  };

  const renderContent = () => {
    switch (user.role) {
      case 'Athlete': {
        if (activeHref === '/dashboard/sessions') return <AthleteSessions />;
        if (activeHref.startsWith('/dashboard/session/')) return <AthleteSessionDetail user={user} />;
        if (activeHref === '/dashboard/load-trend') return <AthleteLoadTrend />;
        if (activeHref === '/dashboard/devices') return <AthleteDevices user={user} />;
        if (activeHref === '/dashboard/sharing') return <AthleteSharing />;
        return <AthleteOverview user={user} />;
      }
      case 'Coach':
      case 'Club admin': {
        if (activeHref === '/dashboard/team-workload') return <CoachTeamWorkload />;
        if (activeHref === '/dashboard/shared-replays') return <CoachSharedReplays />;
        if (activeHref === '/dashboard/clip-builder') return <CoachClipBuilder />;
        if (activeHref === '/dashboard/requests') return <CoachRequests />;
        return <CoachSquad />;
      }
      case 'Scout': {
        if (activeHref.startsWith('/dashboard/player/')) return <ScoutPlayerProfile />;
        return <ScoutShortlist />;
      }
    }
  };

  return (
    <div className="flex min-h-[75vh] flex-col bg-canvas text-ink">
      <TopBar
        user={user}
        isDemo={isDemo}
        onRoleSwitch={handleRoleSwitch}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          user={user}
          navItems={navItems}
          activeHref={activeHref}
          onNavClick={handleNavClick}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 overflow-y-auto p-ds-md lg:p-ds-xl">
          <div className="mx-auto max-w-[1400px]">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}