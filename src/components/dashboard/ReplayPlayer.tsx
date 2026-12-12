import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import * as uPlot from 'uplot';
import {
  type ReplaySample,
  type MatchEvent,
  type AIAdvice,
  formatClock,
  HEART_RATE_ZONES,
  getHRZone,
} from '../../data/metrics';

interface ReplayPlayerProps {
  sessionId: string;
  samples: ReplaySample[];
  events: MatchEvent[];
  advice: AIAdvice[];
  initialPlayhead?: number;
  height?: number;
  showControls?: boolean;
  onSeek?: (t: number) => void;
  isDemo?: boolean;
}

const DURATION = 5400; // 90 minutes in seconds
const HEART_RATE_MAX = 200;
const SPEED_MAX = 30;
const IMPACT_MAX = 8;
const LOAD_MAX = 100;

const COLORS = {
  primary: '#1868db',
  primarySoft: '#e9f2fe',
  accentPurple: '#964ac0',
  accentPurpleSoft: '#f8eefe',
  ink: '#292a2e',
  muted: '#7d818a',
  faint: '#8c8f97',
  canvas: '#ffffff',
  canvasSoft: '#f0f1f2',
  hairline: '#e4e2e7',
  rec: '#964ac0',
  success: '#1868db',
  warning: '#4d8ced',
};

const OPPONENT_COLORS = {
  home: '#1868db',
  away: '#964ac0',
};

function createPitchSVG(width = 640, height = 360): string {
  return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" class="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="pitch-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="42%" stop-color="#f0f1f2" />
          <stop offset="100%" stop-color="#e4e2e7" />
        </linearGradient>
        <linearGradient id="lane-glow" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#1868db" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#1868db" stop-opacity="0.45" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#pitch-sky)" />
      <rect x="0" y="72" width="${width}" height="30" fill="#e4e2e7" opacity="0.6" />
      <line x1="0" y1="102" x2="${width}" y2="102" stroke="#1868db" stroke-opacity="0.55" stroke-width="1.5" />
      <polygon points="85,102 215,102 60,${height} -90,${height}" fill="#e4e2e7" opacity="0.55" />
      <polygon points="340,102 470,102 610,${height} 410,${height}" fill="#e4e2e7" opacity="0.55" />
      <line x1="120" y1="102" x2="-40" y2="${height}" stroke="#7d818a" stroke-opacity="0.28" stroke-width="1.5" />
      <line x1="520" y1="102" x2="680" y2="${height}" stroke="#7d818a" stroke-opacity="0.28" stroke-width="1.5" />
      <polygon points="210,102 430,102 485,186 155,186" fill="none" stroke="#7d818a" stroke-opacity="0.35" stroke-width="1.5" />
      <ellipse cx="320" cy="186" rx="54" ry="18" fill="none" stroke="#7d818a" stroke-opacity="0.35" stroke-width="1.5" />
      <path d="M18 42 V18 H42" fill="none" stroke="#1868db" stroke-width="2.5" stroke-linecap="square" />
      <path d="M${width - 42} 18 H${width - 18} V42" fill="none" stroke="#1868db" stroke-width="2.5" stroke-linecap="square" />
      <path d="M18 ${height - 42} V${height - 18} H42" fill="none" stroke="#1868db" stroke-width="2.5" stroke-linecap="square" />
      <path d="M${width - 42} ${height - 18} H${width - 18} V${height - 42}" fill="none" stroke="#1868db" stroke-width="2.5" stroke-linecap="square" />
      <circle cx="320" cy="180" r="14" fill="none" stroke="#1868db" stroke-opacity="0.4" stroke-width="1" />
      <line x1="312" y1="180" x2="328" y2="180" stroke="#1868db" stroke-opacity="0.45" stroke-width="1" />
      <line x1="320" y1="172" x2="320" y2="188" stroke="#1868db" stroke-opacity="0.45" stroke-width="1" />
    </svg>
  `;
}

function OpponentBox({ x, y, color, label, team }: { x: number; y: number; color: string; label: string; team: 'home' | 'away' }) {
  const teamColor = team === 'home' ? OPPONENT_COLORS.home : OPPONENT_COLORS.away;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r="14" fill={teamColor} fillOpacity={0.15} stroke={teamColor} strokeWidth={1.5} />
      <circle r="5" fill="#ffffff" stroke={teamColor} strokeWidth={1.5} />
      <path d="M-8 8 h16 l2 12 h-20 z" fill={teamColor} />
      <text x="0" y="40" textAnchor="middle" fill={teamColor} fontFamily="monospace" fontSize="9" fontWeight="700">{label}</text>
    </g>
  );
}

function PassLane({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <g>
      <path
        d="M320 330 Q235 250 166 172"
        fill="none"
        stroke="url(#lane-glow)"
        strokeWidth="3.5"
        strokeDasharray="9 7"
        strokeLinecap="round"
      />
      <polygon points="160,165 174,169 166,180" fill="#1868db" />
    </g>
  );
}

function Ball({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r="14" fill="#FFFFFF" stroke="#e4e2e7" strokeWidth={2} />
      <polygon points="0,-9 7,-3 4,11 -4,11 -7,-3" fill="#292a2e" />
    </g>
  );
}

function AITooltip({ children }: { children: ReactElement }) {
  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 rounded-sm border border-primary/60 bg-blue-soft px-3 py-2 text-xs text-ink shadow-card z-10">
      {children}
    </div>
  );
}

export default function ReplayPlayer({
  sessionId,
  samples,
  events,
  advice,
  initialPlayhead = 0,
  height = 360,
  showControls = true,
  onSeek,
  isDemo = true,
}: ReplayPlayerProps): ReactElement {
  const [playhead, setPlayhead] = useState(initialPlayhead);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rewindEvent, setRewindEvent] = useState<MatchEvent | null>(null);
  const [clipRange, setClipRange] = useState<[number, number] | null>(null);

  const animationRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(0);
  const povRef = useRef<HTMLDivElement>(null);
  const chartsRef = useRef<(uPlot | null)[]>([null, null, null, null]);

  const currentSample = useMemo(() => samples[playhead] || samples[0], [samples, playhead]);
  const currentEvent = useMemo(() => events.find(e => e.t === playhead), [events, playhead]);

  // Reduced motion detection
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) return;

    const animate = (timestamp: number) => {
      if (!lastTimestampRef.current) lastTimestampRef.current = timestamp;
      const delta = (timestamp - lastTimestampRef.current) * speed / 1000; // seconds
      lastTimestampRef.current = timestamp;

      setPlayhead(prev => {
        const next = Math.min(DURATION, prev + delta);
        if (next >= DURATION) {
          setIsPlaying(false);
          return DURATION;
        }
        return next;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, speed]);

  // Sync charts cursor
  useEffect(() => {
    chartsRef.current.forEach(chart => {
      if (chart) {
        chart.setCursor({ x: playhead / DURATION });
      }
    });
  }, [playhead]);

  // Notify parent of seek
  useEffect(() => {
    if (onSeek) onSeek(playhead);
  }, [playhead, onSeek]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          setIsPlaying(prev => !prev);
          break;
        case 'ArrowLeft':
        case 'j':
          e.preventDefault();
          setPlayhead(prev => Math.max(0, prev - 10));
          break;
        case 'ArrowRight':
        case 'l':
          e.preventDefault();
          setPlayhead(prev => Math.min(DURATION, prev + 10));
          break;
        case '1':
          setSpeed(1);
          break;
        case '2':
          setSpeed(2);
          break;
        case '4':
          setSpeed(4);
          break;
        case 'Home':
          setPlayhead(0);
          break;
        case 'End':
          setPlayhead(DURATION);
          break;
        case 'Escape':
          setDrawerOpen(false);
          setRewindEvent(null);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Helper functions
  const togglePlay = useCallback(() => setIsPlaying(prev => !prev), []);
  const seek = useCallback((t: number) => setPlayhead(Math.max(0, Math.min(DURATION, t))), []);
  const seekRelative = useCallback((delta: number) => setPlayhead(prev => Math.max(0, Math.min(DURATION, prev + delta))), []);
  const setSpeedHandler = useCallback((s: 1 | 2 | 4) => setSpeed(s), []);
  const handleRewind = useCallback((event: MatchEvent) => {
    setRewindEvent(event);
    const start = Math.max(0, event.t - 10);
    const end = Math.min(DURATION, event.t + 10);
    setClipRange([start, end]);
    setPlayhead(start);
    setIsPlaying(true);
  }, []);

  const handleChartClick = useCallback((u: uPlot, pos: { x: number; y: number }) => {
    const t = Math.round(pos.x * DURATION);
    seek(t);
  }, [seek]);

  const formatSpeed = (v: number) => v.toFixed(1);
  const formatHR = (v: number) => Math.round(v).toString();
  const formatDist = (v: number) => v.toFixed(1);
  const formatImpact = (v: number) => v.toFixed(1);
  const formatLoad = (v: number) => Math.round(v).toString();

  // ============================================================
  // uPlot Chart Configurations
  // ============================================================

  const chartOpts = useMemo(() => ({
    width: 300,
    height: 120,
    scales: {
      x: { time: false, min: 0, max: DURATION },
      y: { auto: true },
    },
    series: [
      {},
      {
        stroke: COLORS.primary,
        width: 1.5,
        fill: 'rgba(24, 104, 219, 0.1)',
      },
    ],
    axes: [
      { show: false },
      { show: false },
    ],
    hooks: {
      draw: [
        (u: uPlot) => {
          const ctx = u.ctx;
          const { left, top, width, height } = u.bbox;
          // Draw HR zones for heart rate chart
          if (u.series[1].stroke === COLORS.accentPurple) {
            HEART_RATE_ZONES.forEach(zone => {
              const y1 = u.valToPos(zone.max, 'y', true);
              const y2 = u.valToPos(zone.min, 'y', true);
              ctx.fillStyle = zone.color + '33';
              ctx.fillRect(left, y2, width, y1 - y2);
            });
          }
        },
      ],
    },
    cursor: {
      show: true,
      x: true,
      y: false,
      drag: { x: true, y: false },
      focus: { prox: 10 },
      lock: true,
      points: { show: false },
    },
  }), []);

  const speedChartOpts = useMemo(() => ({
    ...chartOpts,
    series: [
      {},
      { ...chartOpts.series[1], stroke: COLORS.primary, fill: 'rgba(24, 104, 219, 0.1)' },
    ],
    scales: { ...chartOpts.scales, y: { min: 0, max: SPEED_MAX } },
  }), []);

  const hrChartOpts = useMemo(() => ({
    ...chartOpts,
    series: [
      {},
      { ...chartOpts.series[1], stroke: COLORS.accentPurple, fill: 'rgba(150, 74, 192, 0.1)' },
    ],
    scales: { ...chartOpts.scales, y: { min: 50, max: HEART_RATE_MAX } },
  }), []);

  const distChartOpts = useMemo(() => ({
    ...chartOpts,
    series: [
      {},
      { ...chartOpts.series[1], stroke: COLORS.success, fill: 'rgba(24, 104, 219, 0.1)' },
    ],
    scales: { ...chartOpts.scales, y: { min: 0, max: Math.max(...samples.map(s => s.distance)) * 1.1 } },
  }), [samples]);

  const impactChartOpts = useMemo(() => ({
    ...chartOpts,
    series: [
      {},
      { ...chartOpts.series[1], stroke: COLORS.warning, fill: 'rgba(77, 140, 237, 0.14)' },
    ],
    scales: { ...chartOpts.scales, y: { min: 0, max: IMPACT_MAX } },
  }), []);

  // ============================================================
  // Render
  // ============================================================

  const pitchWidth = 640;
  const pitchHeight = 360;

  return (
    <div className="flex flex-col gap-ds-lg" data-replay-player>
      {/* Connection Status Chips */}
      <div className="flex flex-wrap items-center gap-ds-sm" role="status" aria-label="Connection status">
        {[
          { id: 'pod', label: 'Pod', connected: true },
          { id: 'camera', label: 'Camera', connected: true },
          { id: 'hr', label: 'Heart-rate', connected: true },
          { id: 'gps', label: 'GPS', connected: true },
          { id: 'sync', label: 'Sync', connected: true },
        ].map(({ id, label, connected }) => (
          <span
            key={id}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-ds-sm py-ds-xxs font-mono text-caption uppercase tracking-wider leading-none ${
              connected
                ? 'bg-blue-soft text-primary border border-primary/30'
                : 'bg-accent-purple-soft text-accent-purple border border-accent-purple/35'
            }`}
          >
            <span className={`size-2 rounded-full ${connected ? 'bg-primary' : 'bg-accent-purple'}`} aria-hidden="true" />
            {label}
          </span>
        ))}
        {isDemo && (
          <Badge variant="illustrative" label="Illustrative data" className="ml-auto" />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-ds-xl">
        {/* Left: POV Panel + Scrub Bar */}
        <div className="lg:col-span-7 flex flex-col gap-ds-md">
          <div className="relative overflow-hidden rounded-lg border border-hairline bg-canvas">
            <div className="flex items-center justify-between gap-ds-xs border-b border-hairline bg-canvas-soft px-ds-md py-ds-sm">
              <div className="inline-flex items-center gap-ds-xs font-mono text-caption font-bold uppercase tracking-wider text-ink">
                <span className={`size-2.5 rounded-full ${isPlaying ? 'bg-rec motion-safe:animate-pulse' : 'bg-muted'}`} aria-hidden="true" />
                <span>{isPlaying ? 'LIVE' : 'PAUSED'}</span>
                <span className="text-muted" aria-hidden="true">|</span>
                <span className="text-muted">CAM-01 POV</span>
              </div>
              <div className="font-mono text-heading-sm font-bold text-ink tabular-nums" aria-live="polite">
                {formatClock(playhead)} / 90:00
              </div>
            </div>

            <div
              ref={povRef}
              className="relative aspect-[16/9] w-full overflow-hidden"
              role="img"
              aria-label={`First-person replay at ${formatClock(playhead)}`}
            >
              {/* Static pitch background */}
              <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: createPitchSVG(pitchWidth, pitchHeight) }} />

              {/* Animated pitch lines (perspective shift based on playhead) */}
              {!reducedMotion && (
                <div
                  className="absolute inset-0 transition-transform duration-100 ease-linear"
                  style={{
                    transform: `translateX(${(playhead / DURATION) * -20}px)`,
                  }}
                  aria-hidden="true"
                >
                  <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: createPitchSVG(pitchWidth, pitchHeight) }} />
                </div>
              )}

              {/* Opponent boxes */}
              <div className="absolute inset-0 pointer-events-none" style={{ width: pitchWidth, height: pitchHeight }}>
                <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
                  {/* Home team players (blue) */}
                  <OpponentBox x={152} y={158} color={OPPONENT_COLORS.home} label="OPEN" team="home" />
                  <OpponentBox x={388} y={154} color={OPPONENT_COLORS.away} label="PRESS" team="away" />
                  <OpponentBox x={280} y={200} color={OPPONENT_COLORS.home} label="MID" team="home" />
                  <OpponentBox x={420} y={220} color={OPPONENT_COLORS.away} label="DEF" team="away" />
                  <OpponentBox x={200} y={120} color={OPPONENT_COLORS.home} label="FW" team="home" />
                  <OpponentBox x={480} y={140} color={OPPONENT_COLORS.away} label="CB" team="away" />

                  {/* Pass lane near missed pass event */}
                  <PassLane visible={playhead >= 4024 && playhead <= 4044} />
                </svg>
              </div>

              {/* Ball position (moves with playhead) */}
              <div
                className="absolute pointer-events-none"
                style={{
                  left: `${320 + Math.sin(playhead / 100) * 100}px`,
                  top: `${336 - Math.cos(playhead / 200) * 50}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                aria-hidden="true"
              >
                <Ball x={0} y={0} />
              </div>

              {/* AI Tip bubble at missed pass */}
              {playhead >= 4024 && playhead <= 4044 && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10" role="status" aria-live="polite">
                  <div className="flex items-start gap-2 rounded-sm border border-primary/60 bg-blue-soft px-3 py-2 shadow-card">
                    <span className="mt-0.5 shrink-0 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                      AI TIP
                    </span>
                    <p className="text-sm font-medium text-ink max-w-xs">
                      Scan left before you receive: the open pass was missed
                    </p>
                  </div>
                </div>
              )}

              {/* REC indicator */}
              {isPlaying && !reducedMotion && (
                <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-accent-purple/90 px-2 py-1 text-[10px] font-mono font-bold text-white animate-pulse" aria-hidden="true">
                  <span className="size-1.5 rounded-full bg-white" />
                  REC
                </div>
              )}
            </div>

            {/* Scrub Bar */}
            <div className="px-ds-md py-ds-sm bg-canvas border-t border-hairline" role="slider" aria-label="Match timeline" aria-valuemin={0} aria-valuemax={DURATION} aria-valuenow={playhead} tabIndex={0} onKeyDown={e => {
              if (e.key === 'ArrowLeft') seekRelative(-10);
              else if (e.key === 'ArrowRight') seekRelative(10);
            }}>
              <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums mb-1">
                <span>00:00</span>
                <span className="font-semibold text-primary">{formatClock(playhead)} / 90:00</span>
                <span>90:00</span>
              </div>
              <div className="relative h-3 w-full rounded-full border border-hairline/50 bg-canvas" onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = (e.clientX - rect.left) / rect.width;
                seek(Math.round(pct * DURATION));
              }}>
                {/* Progress fill */}
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-primary"
                  style={{ width: `${(playhead / DURATION) * 100}%` }}
                />
                {/* Event markers */}
                {events.map(event => (
                  <span
                    key={event.t}
                    className="absolute top-0 h-full w-1 rounded-xs"
                    style={{
                      left: `${(event.t / DURATION) * 100}%`,
                      backgroundColor: event.type === 'sprint' ? COLORS.primary :
                                     event.type === 'impact' ? COLORS.accentPurple :
                                     event.type === 'hr_peak' ? COLORS.rec : COLORS.warning,
                    }}
                    title={`${event.label} @ ${formatClock(event.t)}`}
                    aria-hidden="true"
                  />
                ))}
                {/* Playhead handle */}
                <span
                  className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-canvas bg-primary shadow-pill"
                  style={{ left: `${(playhead / DURATION) * 100}%` }}
                  aria-hidden="true"
                />
                {/* Clip range highlight */}
                {clipRange && (
                  <div
                    className="absolute top-0 h-full rounded-full bg-primary/20"
                    style={{
                      left: `${(clipRange[0] / DURATION) * 100}%`,
                      width: `${((clipRange[1] - clipRange[0]) / DURATION) * 100}%`,
                    }}
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          </div>

          {/* HUD Tiles */}
          <div className="grid grid-cols-2 gap-ds-sm sm:grid-cols-5" aria-label="Live HUD telemetry">
            <HUDTile
              label="SPEED"
              value={formatSpeed(currentSample.speed)}
              unit="km/h"
              color={COLORS.primary}
              trend={currentSample.speed > 20 ? 'high' : 'normal'}
            />
            <HUDTile
              label="DISTANCE"
              value={formatDist(currentSample.distance)}
              unit="km"
              color={COLORS.success}
            />
            <HUDTile
              label="HEART RATE"
              value={formatHR(currentSample.hr)}
              unit="bpm"
              color={getHRZone(currentSample.hr).color}
              zone={getHRZone(currentSample.hr).name}
            />
            <HUDTile
              label="IMPACT"
              value={formatImpact(currentSample.impact)}
              unit="g"
              color={currentSample.impact > 4 ? COLORS.rec : COLORS.warning}
              alert={currentSample.impact > 4}
            />
            <HUDTile
              label="LOAD"
              value={formatLoad(currentSample.load)}
              unit="%"
              color={currentSample.load > 70 ? COLORS.rec : currentSample.load > 40 ? COLORS.warning : COLORS.success}
            />
          </div>
        </div>

        {/* Right: Synced Charts */}
        <div className="lg:col-span-5 flex flex-col gap-ds-md">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-caption font-bold uppercase tracking-wider text-primary">LIVE CHARTS</h3>
            <span className="font-mono text-caption text-muted">Click to seek</span>
          </div>

          <div className="grid grid-cols-1 gap-ds-sm sm:grid-cols-2">
            <ChartContainer
              ref={el => chartsRef.current[0] = el}
              opts={speedChartOpts}
              data={[
                samples.map((_, i) => i),
                samples.map(s => s.speed),
              ]}
              title="Speed (km/h)"
              color={COLORS.primary}
              onClick={handleChartClick}
            />
            <ChartContainer
              ref={el => chartsRef.current[1] = el}
              opts={hrChartOpts}
              data={[
                samples.map((_, i) => i),
                samples.map(s => s.hr),
              ]}
              title="Heart Rate (bpm)"
              color={COLORS.accentPurple}
              zones={HEART_RATE_ZONES}
              onClick={handleChartClick}
            />
            <ChartContainer
              ref={el => chartsRef.current[2] = el}
              opts={distChartOpts}
              data={[
                samples.map((_, i) => i),
                samples.map(s => s.distance),
              ]}
              title="Distance (km)"
              color={COLORS.success}
              onClick={handleChartClick}
            />
            <ChartContainer
              ref={el => chartsRef.current[3] = el}
              opts={impactChartOpts}
              data={[
                samples.map((_, i) => i),
                samples.map(s => s.impact),
              ]}
              title="Impact (g)"
              color={COLORS.warning}
              onClick={handleChartClick}
            />
          </div>
        </div>
      </div>

      {/* Events List + Workload Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-ds-xl">
        <div className="lg:col-span-7">
          <h3 className="font-mono text-caption font-bold uppercase tracking-wider text-primary mb-ds-sm">KEY EVENTS</h3>
          <div className="flex flex-col gap-ds-xs">
            {events.map((event, idx) => (
              <button
                key={event.t}
                onClick={() => seek(event.t)}
                className="flex items-center justify-between gap-ds-sm rounded-sm border border-hairline bg-canvas px-ds-md py-ds-sm text-left transition-colors hover:bg-canvas-soft focus-visible:outline-2 focus-visible:outline-primary"
              >
                <div className="flex items-center gap-ds-sm">
                  <span className="inline-flex size-8 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white"
                    style={{ backgroundColor: event.type === 'sprint' ? COLORS.primary :
                                                          event.type === 'impact' ? COLORS.accentPurple :
                                                          event.type === 'hr_peak' ? COLORS.rec : COLORS.warning }}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{event.label}</p>
                    <p className="font-mono text-caption text-muted">{formatClock(event.t)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-ds-sm">
                  <>
                    {event.value > 0 && (
                      <span className="font-mono text-body font-bold text-ink tabular-nums"
                        style={{ color: event.type === 'sprint' ? COLORS.primary :
                                                            event.type === 'impact' ? COLORS.accentPurple : COLORS.rec }}>
                        {event.value} {event.unit}
                      </span>
                    )}
                    {event.aiTip && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-soft px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                        AI TIP
                      </span>
                    )}
                    <span className="inline-flex size-8 items-center justify-center rounded-full border border-hairline text-muted hover:bg-canvas-soft cursor-pointer" onClick={e => { e.stopPropagation(); handleRewind(event); }} aria-label={`Rewind 20s around ${event.label}`}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4v16l7-8-7-8z"/><path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9"/></svg>
                    </span>
                  </>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h3 className="font-mono text-caption font-bold uppercase tracking-wider text-primary mb-ds-sm">WORKLOAD &amp; INJURY-RISK INSIGHTS</h3>
          <div className="grid grid-cols-1 gap-ds-sm">
            {advice.map((card, idx) => (
              <AIAdviceCard
                key={card.id}
                card={card}
                index={idx}
                onFeedback={() => {}}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-ds-md rounded-lg border border-hairline bg-canvas-soft p-ds-md">
          <div className="flex items-center gap-ds-sm">
            <button onClick={() => seekRelative(-10)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-primary hover:text-on-primary cursor-pointer" aria-label="Skip back 10s" title="← / J (10s back)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>
            </button>
            <button onClick={togglePlay} className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover cursor-pointer" aria-label={isPlaying ? 'Pause' : 'Play'} title="Space / K (Play/Pause)">
              {isPlaying ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 9-14 9z"/></svg>
              )}
            </button>
            <button onClick={() => seekRelative(10)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-primary hover:text-on-primary cursor-pointer" aria-label="Skip forward 10s" title="→ / L (10s forward)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
            </button>
          </div>

          <div className="flex items-center gap-ds-xs" role="group" aria-label="Playback speed">
            {([1, 2, 4] as const).map(s => (
              <button
                key={s}
                onClick={() => setSpeedHandler(s)}
                className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full font-mono text-caption font-bold transition-colors ${
                  speed === s
                    ? 'bg-primary text-on-primary'
                    : 'bg-canvas text-ink hover:bg-blue-soft'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <div className="flex items-center gap-ds-sm">
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-md py-ds-xs font-mono text-caption font-semibold text-ink hover:bg-blue-soft cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              How to read
            </button>
            {rewindEvent && (
              <button
                onClick={() => { setRewindEvent(null); setClipRange(null); }}
                className="inline-flex min-h-[40px] items-center gap-ds-xs rounded-full bg-accent-purple-soft px-ds-md py-ds-xs font-mono text-caption font-semibold text-accent-purple cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Exit rewind
              </button>
            )}
          </div>
        </div>
      )}

      {/* How-to Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="How to read this screen">
          <div className="fixed inset-0 bg-surface-dark/80 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="fixed inset-y-0 right-0 w-full max-w-sm flex flex-col bg-canvas border-l border-hairline shadow-card z-10 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-hairline p-ds-md">
              <h2 className="font-display text-heading-sm text-ink">How to read this screen</h2>
              <button onClick={() => setDrawerOpen(false)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-ink hover:bg-canvas-soft" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>
            <div className="flex-1 overflow-y-auto p-ds-md space-y-ds-md">
              {[
                'Use the scrub bar or ←/→ keys to navigate the 90-minute match timeline.',
                'Click any chart to jump the replay to that moment — all views stay in sync.',
                'HUD tiles show live values at the playhead; color indicates zone (blue=normal, purple=elevated/high).',
                'Key events are marked on the timeline; click an event to jump there, or the rewind icon to loop ±10s.',
                'AI advice cards give workload & injury-risk insights (not medical advice). Thumbs up/down helps us improve.',
              ].map((tip, i) => (
                <div key={i} className="flex gap-ds-sm">
                  <span className="inline-flex shrink-0 size-6 items-center justify-center rounded-full bg-blue-soft font-mono text-caption font-bold text-primary">{i + 1}</span>
                  <p className="text-body-sm text-ink mt-0.5">{tip}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-hairline p-ds-md">
              <button onClick={() => setDrawerOpen(false)} className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover">Got it</button>
            </div>
          </div>
        </div>
      )}

      {/* Rewind Moment Banner */}
      {rewindEvent && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-ds-md rounded-lg bg-accent-purple-soft border border-accent-purple/35 px-ds-lg py-ds-md shadow-card" role="status" aria-live="polite">
          <span className="font-mono text-caption font-semibold text-accent-purple">Rewind: {rewindEvent.label} @ {formatClock(rewindEvent.t)}</span>
          <span className="text-body-sm text-ink">Looping ±10s — press Exit rewind to return</span>
        </div>
      )}
    </div>
  );
}

// ============================================================
// Sub-components
// ============================================================

function HUDTile({ label, value, unit, color, trend, zone, alert }: {
  label: string;
  value: string;
  unit: string;
  color: string;
  trend?: 'high' | 'normal';
  zone?: string;
  alert?: boolean;
}) {
  return (
    <div className="rounded-sm border border-hairline bg-canvas p-ds-sm" style={{ borderLeftColor: color, borderLeftWidth: 4 }}>
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="font-mono text-xl font-bold text-ink tabular-nums" style={{ color }}>{value}</span>
        <span className="font-mono text-caption font-semibold text-muted">{unit}</span>
      </div>
      {zone && <p className="mt-0.5 font-mono text-[10px] font-medium" style={{ color }}>{zone}</p>}
      {trend === 'high' && <p className="mt-0.5 font-mono text-[10px] font-bold text-rec">● High</p>}
      {alert && <p className="mt-0.5 font-mono text-[10px] font-bold text-rec">⚠ High impact</p>}
    </div>
  );
}

function ChartContainer({
  ref,
  opts,
  data,
  title,
  color,
  zones,
  onClick,
}: {
  ref: (el: uPlot | null) => void;
  opts: uPlot.Options;
  data: uPlot.AlignedData;
  title: string;
  color: string;
  zones?: typeof HEART_RATE_ZONES;
  onClick: (u: uPlot, pos: { x: number; y: number }) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<uPlot | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const u = new uPlot(opts, data, containerRef.current);
    chartRef.current = u;
    ref(u);

    const handleClick = (e: MouseEvent) => {
      const rect = containerRef.current!.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      onClick(u, { x, y });
    };

    containerRef.current.addEventListener('click', handleClick);
    return () => {
      containerRef.current?.removeEventListener('click', handleClick);
      u.destroy();
      chartRef.current = null;
      ref(null);
    };
  }, [opts, data, ref, onClick]);

  return (
    <div className="rounded-sm border border-hairline bg-canvas p-ds-sm">
      <p className="font-mono text-caption font-bold uppercase tracking-wider text-primary mb-1">{title}</p>
      <div ref={containerRef} className="w-full" style={{ height: 100 }} tabIndex={0} role="img" aria-label={`${title} chart, click to seek`} />
    </div>
  );
}

function AIAdviceCard({ card, index, onFeedback }: { card: AIAdvice; index: number; onFeedback: (helpful: boolean) => void }) {
  const categoryConfig = {
    technique: { color: COLORS.primary, bg: COLORS.primarySoft, icon: '🎯', label: 'TECHNIQUE' },
    workload: { color: COLORS.accentPurple, bg: COLORS.accentPurpleSoft, icon: '📊', label: 'WORKLOAD' },
    'injury-risk': { color: COLORS.rec, bg: COLORS.accentPurpleSoft, icon: '⚠️', label: 'INJURY-RISK' },
  }[card.category];

  return (
    <div className="rounded-sm border border-hairline bg-canvas p-ds-md" style={{ borderLeftColor: categoryConfig.color, borderLeftWidth: 4 }}>
      <div className="flex items-start justify-between gap-ds-sm">
        <div className="flex items-center gap-ds-xs">
          <span className="text-lg">{categoryConfig.icon}</span>
          <span className="font-mono text-caption font-bold uppercase tracking-wider" style={{ color: categoryConfig.color }}>{categoryConfig.label}</span>
          <span className="inline-flex size-5 items-center justify-center rounded-full font-mono text-[10px] font-bold" style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}>{index + 1}</span>
        </div>
        <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: card.severity === 'info' ? COLORS.primarySoft : COLORS.accentPurpleSoft,
            color: card.severity === 'info' ? COLORS.primary : COLORS.accentPurple,
          }}>
          {card.severity.toUpperCase()}
        </span>
      </div>
      <h4 className="mt-ds-sm font-display text-body font-bold text-ink">{card.title}</h4>
      <p className="mt-1 text-body-sm text-ink/85">{card.description}</p>
      <p className="mt-2 font-mono text-[11px] font-medium text-muted">Why this advice: {card.why}</p>
      <div className="mt-ds-sm flex items-center justify-between gap-ds-sm border-t border-hairline pt-ds-sm">
        <p className="m-0 font-mono text-[10px] font-bold uppercase tracking-wider text-rec">
          This is a workload insight to support decisions, not medical advice.
        </p>
        <div className="flex gap-1">
          <button onClick={() => onFeedback(true)} className="inline-flex min-h-[32px] items-center justify-center gap-1 rounded-full border border-hairline bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink hover:bg-green-100 hover:border-green-400 hover:text-green-700 cursor-pointer" aria-label="Helpful">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
            <span>Helpful</span>
          </button>
          <button onClick={() => onFeedback(false)} className="inline-flex min-h-[32px] items-center justify-center gap-1 rounded-full border border-hairline bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink hover:bg-red-100 hover:border-red-400 hover:text-red-700 cursor-pointer" aria-label="Not helpful">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zM17 22h3a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-3"/></svg>
            <span>Not</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Badge({ variant = 'illustrative', label }: { variant?: 'illustrative' | 'pilot' | 'coming-soon' | 'copper'; label?: string }) {
  const variantClasses = {
    illustrative: 'bg-blue-soft text-primary border border-hairline/70',
    pilot: 'bg-canvas-soft text-ink border border-hairline',
    'coming-soon': 'bg-canvas-soft text-muted border border-hairline/50',
    copper: 'bg-accent-purple-soft text-accent-purple border border-hairline/35',
  }[variant];

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-ds-sm py-ds-xxs font-mono text-caption uppercase tracking-wider leading-none ${variantClasses}`}>
      {variant === 'pilot' && <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />}
      {label ?? 'Illustrative'}
    </span>
  );
}