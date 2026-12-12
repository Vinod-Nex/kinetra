export interface TelemetryMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  illustrative: true;
  note: string;
}

/**
 * Placeholder metric definitions for UI layout verification only.
 * Per BRAND.md compliance: every demo number is explicitly labeled Illustrative.
 */
export const ILLUSTRATIVE_METRICS: TelemetryMetric[] = [
  {
    id: 'speed-peak',
    label: 'Peak sprint speed',
    value: '29.4',
    unit: 'km/h',
    illustrative: true,
    note: 'Illustrative demo metric',
  },
  {
    id: 'heart-rate',
    label: 'Heart rate',
    value: '174',
    unit: 'bpm',
    illustrative: true,
    note: 'Illustrative demo metric',
  },
  {
    id: 'gps-rate',
    label: 'GPS logging rate',
    value: '10–25',
    unit: 'Hz',
    illustrative: true,
    note: 'Target hardware specification range',
  },
  {
    id: 'battery-life',
    label: 'Pod battery window',
    value: '2.5–3',
    unit: 'h',
    illustrative: true,
    note: 'Target hardware specification window',
  },
];

// ============================================================================
// Seeded PRNG for deterministic demo data
// ============================================================================

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function createSeededRandom(seed: number) {
  const rand = mulberry32(seed);
  return {
    next: () => rand(),
    nextInt: (min: number, max: number) => min + Math.floor(rand() * (max - min + 1)),
    nextFloat: (min: number, max: number) => min + rand() * (max - min),
    pick: <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)],
    shuffle: <T>(arr: T[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

// ============================================================================
// Type Definitions
// ============================================================================

export type UserSport = 'Football' | 'Basketball' | 'Rugby' | 'Other';
export type UserRole = 'Athlete' | 'Coach' | 'Club admin' | 'Scout';

export interface Session {
  id: string;
  date: string;           // ISO date
  sport: UserSport;
  durationSec: number;
  distanceKm: number;
  topSpeedKmh: number;
  avgHeartRateBpm: number;
  loadIndex: number;      // 0-100
  status: 'completed' | 'processing' | 'failed';
  replayAvailable: boolean;
  deviceId: string;
}

export interface ReplaySample {
  t: number;              // seconds from start
  speed: number;          // km/h
  hr: number;             // bpm
  distance: number;       // km (cumulative)
  impact: number;         // g
  load: number;           // 0-100
}

export interface MatchEvent {
  t: number;
  type: 'sprint' | 'impact' | 'hr_peak' | 'missed_pass';
  label: string;
  value: number;
  unit: string;
  aiTip?: string;
}

export interface AIAdvice {
  id: string;
  category: 'technique' | 'workload' | 'injury-risk';
  title: string;
  description: string;
  why: string;
  severity: 'info' | 'warning' | 'elevated';
  sessionId: string;
}

export interface SquadPlayer {
  id: string;
  name: string;
  role: 'player' | 'goalkeeper' | 'captain';
  lastSession: string;
  distanceKm: number;
  topSpeedKmh: number;
  avgHeartRateBpm: number;
  loadIndex: number;
  loadStatus: 'balanced' | 'elevated' | 'high';
  sharingWithCoach: boolean;
}

export interface ScoutPlayer {
  id: string;
  name: string;
  sport: UserSport;
  position: string;
  age: number;
  country: string;
  lastActive: string;
  metrics: {
    topSpeed: number;
    avgDistance: number;
    avgLoad: number;
  };
  sharingProfile: boolean;
  highlightsReel: string[];
}

export interface SharingGrant {
  id: string;
  granteeType: 'person' | 'team';
  granteeId: string;
  granteeName: string;
  granteeRole: 'coach' | 'scout' | 'teammate';
  permissions: ('view_sessions' | 'view_replays' | 'view_metrics' | 'request_contact')[];
  grantedAt: string;
  revokedAt: string | null;
}

export interface AuditLogEntry {
  id: string;
  viewerId: string;
  viewerName: string;
  viewerRole: UserRole;
  resourceType: 'session' | 'replay' | 'metrics' | 'profile';
  resourceId: string;
  action: 'viewed' | 'downloaded' | 'shared';
  timestamp: string;
}

// ============================================================================
// Constants
// ============================================================================

const SPORTS: readonly UserSport[] = ['Football', 'Basketball', 'Rugby', 'Other'];
const SPORT_POSITIONS: Record<UserSport, readonly string[]> = {
  Football: ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'],
  Basketball: ['PG', 'SG', 'SF', 'PF', 'C'],
  Rugby: ['Prop', 'Hooker', 'Lock', 'Flanker', '8', 'SH', 'FH', 'CTR', 'WG', 'FB'],
  Other: ['Player'],
};
const COUNTRIES = ['Ireland', 'UK', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands', 'Belgium', 'Portugal', 'Poland', 'Sweden', 'Denmark', 'Norway', 'Finland'];
const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Casey', 'Morgan', 'Riley', 'Avery', 'Quinn', 'Blake', 'Cameron', 'Drew', 'Emery', 'Finley', 'Hayden', 'Jayden', 'Kai', 'Logan', 'Marlowe', 'Nova', 'Oakley', 'Parker', 'Quinn', 'Reese', 'Sage', 'Tatum'];
const LAST_NAMES = ['Anderson', 'Bennett', 'Carter', 'Dawson', 'Ellis', 'Foster', 'Grant', 'Hayes', 'Irving', 'James', 'Kennedy', 'Lawson', 'Miller', 'Nelson', 'Owens', 'Parker', 'Quinn', 'Reed', 'Stevens', 'Thompson', 'Underwood', 'Vaughn', 'Walker', 'Young', 'Zimmerman'];

// ============================================================================
// Demo Data Generators
// ============================================================================

/**
 * Generate deterministic demo sessions for an athlete
 */
export function generateDemoSessions(count = 10, seed = 42): Session[] {
  const rand = createSeededRandom(seed);
  const sessions: Session[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const daysAgo = rand.nextInt(1, 56); // Within last 8 weeks
    const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const sport = rand.pick(SPORTS);
    const durationSec = rand.nextInt(2700, 5400); // 45-90 min
    const distanceKm = Number((rand.nextFloat(4, 12)).toFixed(1));
    const topSpeedKmh = Number((rand.nextFloat(18, 28)).toFixed(1));
    const avgHeartRateBpm = rand.nextInt(130, 170);
    const loadIndex = rand.nextInt(20, 85);

    sessions.push({
      id: `sess-${String(i + 1).padStart(3, '0')}`,
      date: date.toISOString().split('T')[0],
      sport,
      durationSec,
      distanceKm,
      topSpeedKmh,
      avgHeartRateBpm,
      loadIndex,
      status: 'completed',
      replayAvailable: true,
      deviceId: 'kit-demo-1',
    });
  }

  // Sort by date descending (most recent first)
  return sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Generate deterministic per-second replay samples for a session
 * 90 minutes = 5400 samples at 1 Hz
 */
export function generateReplaySamples(sessionId: string, seed = 12345): ReplaySample[] {
  const rand = createSeededRandom(seed + Number(sessionId.replace(/\D/g, '')) || seed);
  const samples: ReplaySample[] = [];
  const duration = 5400; // 90 minutes in seconds

  // Base physiological parameters
  let distance = 0;
  let baseSpeed = rand.nextFloat(7, 10); // jogging pace
  let baseHR = rand.nextInt(110, 130); // aerobic base
  let fatigue = 0;

  // Schedule key events at specific times
  const sprintTimes = [754, 1381, 2332, 3245, 4056]; // ~12:34, 23:01, 38:52, 54:05, 67:36
  const impactTimes = [1391, 2105, 3456, 4892]; // ~23:11, 35:05, 57:36, 81:32
  const hrPeakTime = 2335; // ~38:55
  const missedPassTime = 4034; // ~67:14

  for (let t = 0; t < duration; t++) {
    // Speed model: base + sprint intervals + noise
    let speed = baseSpeed;
    const inSprint = sprintTimes.some(st => t >= st && t < st + rand.nextInt(15, 30));
    if (inSprint) {
      speed = rand.nextFloat(20, 28);
    }
    // Add noise
    speed += rand.nextFloat(-0.5, 0.5);
    speed = Math.max(0, speed);

    // Heart rate model: correlates with speed + drift + noise
    const speedFactor = speed / 25; // 0-1
    let hr = baseHR + Math.round(speedFactor * 50) + Math.round(fatigue * 15);
    hr += rand.nextInt(-3, 3);
    hr = Math.min(200, Math.max(60, hr));

    // Distance: cumulative integral of speed (km/h to km/s)
    distance += speed / 3600;

    // Impact: low baseline + spikes at impact times
    let impact = rand.nextFloat(0.5, 1.5);
    const inImpact = impactTimes.some(it => t === it);
    if (inImpact) {
      impact = rand.nextFloat(3, 7);
    }

    // Load: TRIMP-like accumulation
    const hrZoneWeight = hr < 110 ? 0.5 : hr < 130 ? 1 : hr < 150 ? 2 : hr < 170 ? 3 : 4;
    const loadIncrement = (hrZoneWeight * 1) / 3600; // per second
    const load = Math.min(100, Math.round(t * loadIncrement * 0.1)); // scaled

    // Fatigue drift
    fatigue += 0.00002;

    samples.push({
      t,
      speed: Number(speed.toFixed(1)),
      hr,
      distance: Number(distance.toFixed(2)),
      impact: Number(impact.toFixed(1)),
      load,
    });
  }

  return samples;
}

/**
 * Generate match events for the replay timeline
 */
export function generateMatchEvents(sessionId: string): MatchEvent[] {
  return [
    { t: 754, type: 'sprint', label: 'Sprint', value: 27.4, unit: 'km/h' },
    { t: 1391, type: 'impact', label: 'Impact', value: 6.2, unit: 'g' },
    { t: 2335, type: 'hr_peak', label: 'HR Peak', value: 176, unit: 'bpm' },
    { t: 4034, type: 'missed_pass', label: 'Missed Pass', value: 0, unit: '', aiTip: 'Scan left before you receive: the open pass was missed' },
  ];
}

/**
 * Generate AI advice cards for a session
 */
export function generateAIAdvice(sessionId: string, seed = 999): AIAdvice[] {
  const rand = createSeededRandom(seed + Number(sessionId.replace(/\D/g, '')) || seed);

  const techniqueAdvice = [
    { title: 'Improve left-foot first touch', description: 'Your first touch under pressure on the left side led to 3 turnovers. Practice receiving with sole control.', why: 'Left-foot contacts had 40% higher disposal rate in this session.' },
    { title: 'Shorten passing release time', description: 'Average time on ball before pass: 1.8s. Top quartile players release in <1.2s. Quicker decisions reduce interception risk.', why: 'Possession sequences ending in loss correlated with >2s dwell time.' },
    { title: 'Scan before receiving', description: 'Head-check frequency dropped 60% in second half. Pre-scan awareness correlates with forward pass completion.', why: 'Missed open pass at 67:14 coincided with no head check in prior 3s.' },
  ];

  const workloadAdvice = [
    { title: 'High acute load spike detected', description: 'Session load (78) exceeds 7-day rolling average (52) by 50%. Consider active recovery tomorrow.', why: 'ACWR (Acute:Chronic Workload Ratio) = 1.5, above 1.3 injury-risk threshold.' },
    { title: 'Sprint volume above baseline', description: 'Completed 12 sprints >25 km/h vs. season avg of 7. Ensure 48h recovery before next high-intensity session.', why: 'High-speed running distance 35% above 4-week rolling average.' },
    { title: 'Heart rate drift in final quarter', description: 'HR increased 12bpm at same speed in last 20min. Suggests cardiovascular fatigue or dehydration.', why: 'Decoupling index >5% indicates reduced aerobic efficiency late in session.' },
  ];

  const injuryRiskAdvice = [
    { title: 'Elevated asymmetrical load', description: 'Left-leg impact peaks 18% higher than right. Monitor for unilateral fatigue patterns.', why: 'Impact asymmetry >15% correlates with soft-tissue injury risk in literature.' },
    { title: 'Repeated high-G impacts', description: '4 impacts >5g recorded. Cumulative bone loading may require modified next session.', why: 'Bone strain index exceeded daily threshold; consider non-impact cross-training.' },
    { title: 'Hamstring load warning', description: 'High-speed deceleration frequency doubled vs. baseline. Eccentric hamstring load elevated.', why: 'Deceleration count >20/session associated with hamstring strain in cohort studies.' },
  ];

  return [
    {
      id: `advice-tech-${sessionId}`,
      category: 'technique',
      title: rand.pick(techniqueAdvice).title,
      description: rand.pick(techniqueAdvice).description,
      why: rand.pick(techniqueAdvice).why,
      severity: 'info',
      sessionId,
    },
    {
      id: `advice-work-${sessionId}`,
      category: 'workload',
      title: rand.pick(workloadAdvice).title,
      description: rand.pick(workloadAdvice).description,
      why: rand.pick(workloadAdvice).why,
      severity: 'elevated',
      sessionId,
    },
    {
      id: `advice-risk-${sessionId}`,
      category: 'injury-risk',
      title: rand.pick(injuryRiskAdvice).title,
      description: rand.pick(injuryRiskAdvice).description,
      why: rand.pick(injuryRiskAdvice).why,
      severity: 'warning',
      sessionId,
    },
  ];
}

/**
 * Generate demo squad for coach view
 */
export function generateSquad(count = 18, seed = 2024): SquadPlayer[] {
  const rand = createSeededRandom(seed);
  const squad: SquadPlayer[] = [];
  const roles: SquadPlayer['role'][] = ['player', 'goalkeeper', 'captain'];
  const statuses: SquadPlayer['loadStatus'][] = ['balanced', 'elevated', 'high'];

  for (let i = 0; i < count; i++) {
    const firstName = rand.pick(FIRST_NAMES);
    const lastName = rand.pick(LAST_NAMES);
    const daysAgo = rand.nextInt(0, 7);
    const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const loadIndex = rand.nextInt(15, 90);
    let loadStatus: SquadPlayer['loadStatus'] = 'balanced';
    if (loadIndex > 70) loadStatus = 'high';
    else if (loadIndex > 40) loadStatus = 'elevated';

    squad.push({
      id: `player-${String(i + 1).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      role: rand.pick(roles),
      lastSession: date.toISOString().split('T')[0],
      distanceKm: Number(rand.nextFloat(3, 11).toFixed(1)),
      topSpeedKmh: Number(rand.nextFloat(16, 29).toFixed(1)),
      avgHeartRateBpm: rand.nextInt(125, 175),
      loadIndex,
      loadStatus,
      sharingWithCoach: rand.next() > 0.3,
    });
  }

  return squad;
}

/**
 * Generate scout shortlist
 */
export function generateScoutShortlist(count = 12, seed = 2025): ScoutPlayer[] {
  const rand = createSeededRandom(seed);
  const shortlist: ScoutPlayer[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = rand.pick(FIRST_NAMES);
    const lastName = rand.pick(LAST_NAMES);
    const sport = rand.pick(SPORTS);
    const position = rand.pick(SPORT_POSITIONS[sport]);
    const age = rand.nextInt(16, 28);
    const daysAgo = rand.nextInt(0, 14);
    const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    shortlist.push({
      id: `scout-${String(i + 1).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      sport,
      position,
      age,
      country: rand.pick(COUNTRIES),
      lastActive: date.toISOString().split('T')[0],
      metrics: {
        topSpeed: Number(rand.nextFloat(20, 30).toFixed(1)),
        avgDistance: Number(rand.nextFloat(5, 11).toFixed(1)),
        avgLoad: rand.nextInt(30, 80),
      },
      sharingProfile: rand.next() > 0.4,
      highlightsReel: [`sess-${String(rand.nextInt(1, 10)).padStart(3, '0')}`, `sess-${String(rand.nextInt(1, 10)).padStart(3, '0')}`],
    });
  }

  return shortlist;
}

/**
 * Generate sharing grants for athlete
 */
export function generateSharingGrants(seed = 3030): SharingGrant[] {
  const rand = createSeededRandom(seed);
  const permissions = ['view_sessions', 'view_replays', 'view_metrics', 'request_contact'] as const;
  const grants: SharingGrant[] = [
    {
      id: 'grant-1',
      granteeType: 'person',
      granteeId: 'coach-martin',
      granteeName: 'Coach Martin O\'Sullivan',
      granteeRole: 'coach',
      permissions: ['view_sessions', 'view_replays', 'view_metrics', 'request_contact'],
      grantedAt: '2026-11-15T10:00:00Z',
      revokedAt: null,
    },
    {
      id: 'grant-2',
      granteeType: 'team',
      granteeId: 'team-kinetra-fc',
      granteeName: 'KINETRA FC U23 Squad',
      granteeRole: 'teammate',
      permissions: ['view_sessions', 'view_metrics'],
      grantedAt: '2026-12-01T14:30:00Z',
      revokedAt: null,
    },
    {
      id: 'grant-3',
      granteeType: 'person',
      granteeId: 'scout-jones',
      granteeName: 'Scout Sarah Jones (Arsenal WFC)',
      granteeRole: 'scout',
      permissions: ['view_sessions', 'view_replays'],
      grantedAt: '2026-11-28T09:15:00Z',
      revokedAt: '2026-12-05T16:00:00Z',
    },
  ];

  return grants;
}

/**
 * Generate audit log entries
 */
export function generateAuditLog(seed = 4040): AuditLogEntry[] {
  const rand = createSeededRandom(seed);
  const viewers = [
    { id: 'coach-martin', name: 'Coach Martin O\'Sullivan', role: 'Coach' as UserRole },
    { id: 'scout-jones', name: 'Scout Sarah Jones', role: 'Scout' as UserRole },
    { id: 'player-001', name: 'Alex Anderson', role: 'Athlete' as UserRole },
    { id: 'player-002', name: 'Jordan Bennett', role: 'Athlete' as UserRole },
  ];
  const resources = ['sess-001', 'sess-002', 'sess-003', 'sess-004', 'sess-005'];
  const actions: AuditLogEntry['action'][] = ['viewed', 'downloaded', 'shared'];
  const resourceTypes: AuditLogEntry['resourceType'][] = ['session', 'replay', 'metrics', 'profile'];

  const log: AuditLogEntry[] = [];
  for (let i = 0; i < 25; i++) {
    const viewer = rand.pick(viewers);
    log.push({
      id: `audit-${String(i + 1).padStart(3, '0')}`,
      viewerId: viewer.id,
      viewerName: viewer.name,
      viewerRole: viewer.role,
      resourceType: rand.pick(resourceTypes),
      resourceId: rand.pick(resources),
      action: rand.pick(actions),
      timestamp: new Date(Date.now() - rand.nextInt(0, 30 * 24 * 60 * 60 * 1000)).toISOString(),
    });
  }

  return log.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format seconds as MM:SS or HH:MM:SS
 */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format duration as "Xh Ym" or "Ym"
 */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

/**
 * Get load status color class
 */
export function getLoadStatusClass(status: 'balanced' | 'elevated' | 'high'): string {
  switch (status) {
    case 'balanced': return 'bg-blue-soft text-primary';
    case 'elevated': return 'bg-accent-purple-soft text-accent-purple';
    case 'high': return 'bg-red-100 text-red-800';
  }
}

/**
 * Get load status label
 */
export function getLoadStatusLabel(status: 'balanced' | 'elevated' | 'high'): string {
  switch (status) {
    case 'balanced': return 'Balanced';
    case 'elevated': return 'Elevated';
    case 'high': return 'High load';
  }
}

/**
 * Heart rate zone configuration (5 zones)
 */
export const HEART_RATE_ZONES = [
  { name: 'Recovery', min: 0, max: 110, color: '#f0f1f2' },
  { name: 'Aerobic', min: 110, max: 130, color: '#e9f2fe' },
  { name: 'Tempo', min: 130, max: 150, color: '#4d8ced' },
  { name: 'Threshold', min: 150, max: 170, color: '#1868db' },
  { name: 'VO2 Max', min: 170, max: 220, color: '#964ac0' },
] as const;

export function getHRZone(hr: number): typeof HEART_RATE_ZONES[0] {
  return HEART_RATE_ZONES.find(z => hr >= z.min && hr < z.max) || HEART_RATE_ZONES[HEART_RATE_ZONES.length - 1];
}

/**
 * CSV export helper
 */
export function generateSessionCSV(session: Session, samples: ReplaySample[]): string {
  const headers = ['timestamp', 'speed_kmh', 'heart_rate_bpm', 'distance_km', 'impact_g', 'load_index'];
  const rows = samples.map(s => [
    formatClock(s.t),
    s.speed.toString(),
    s.hr.toString(),
    s.distance.toString(),
    s.impact.toString(),
    s.load.toString(),
  ]);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}