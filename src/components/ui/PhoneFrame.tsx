import { useEffect, useMemo, useState, type ReactElement } from 'react';

export type PhoneScreenType =
  | 'charge'
  | 'home'
  | 'app-store'
  | 'pair'
  | 'wifi'
  | 'calibrate'
  | 'record'
  | 'sync';

export interface SimulatorLiveDetail {
  screen: PhoneScreenType;
  podBattery?: number;
  cameraBattery?: number;
  storageLeft?: string;
  lastSync?: string;
  statusBanner?: string;
}

interface PhoneFrameProps {
  screen?: PhoneScreenType;
  channel?: string;
  className?: string;
}

function BatteryIcon({
  label,
  level,
  charging,
  low,
}: {
  label: string;
  level: number;
  charging: boolean;
  low?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex h-24 w-14 items-end rounded-sm border-2 border-hairline bg-canvas-soft p-1">
        <div
          className={`w-full rounded-[6px] transition-all duration-300 ${
            low ? 'bg-accent-purple' : 'bg-primary'
          }`}
          style={{ height: `${Math.max(8, Math.min(100, level))}%` }}
        />
        {charging && (
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 font-mono text-caption font-bold text-primary"
          >
            +
          </span>
        )}
      </div>
      <div className="text-center">
        <p className="m-0 text-caption font-semibold text-ink">{label}</p>
        <p className="m-0 font-mono text-[11px] font-semibold text-ink/80 tabular-nums">
          {level}% {low ? '(low)' : charging ? 'charging' : ''}
        </p>
      </div>
    </div>
  );
}

function LedStatus({
  tone,
  label,
}: {
  tone: 'connected' | 'searching' | 'alert';
  label: string;
}) {
  const dotColors = {
    connected: 'bg-primary',
    searching: 'bg-blue-light',
    alert: 'bg-accent-purple',
  };
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`size-3 rounded-full ${dotColors[tone]}`} aria-hidden="true" />
      <p className="m-0 text-center text-[11px] font-medium text-ink/85">{label}</p>
    </div>
  );
}

function StatusChip({
  label,
  state,
}: {
  label: string;
  state: 'searching' | 'connected' | 'weak' | 'error' | 'off';
}) {
  const styles = {
    searching: 'bg-canvas-soft text-primary border-hairline',
    connected: 'bg-blue-soft text-primary border-primary/35',
    weak: 'bg-accent-purple-soft text-accent-purple border-accent-purple/35',
    error: 'bg-accent-purple-soft text-accent-purple border-accent-purple/35',
    off: 'bg-canvas-soft text-ink/80 border-hairline',
  };
  const symbols = {
    searching: '↻',
    connected: '✓',
    weak: '!',
    error: '×',
    off: '○',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${styles[state]}`}
    >
      <span aria-hidden="true">{symbols[state]}</span>
      <span>{label}</span>
    </span>
  );
}

function SyncStep({ label, progress }: { label: string; progress: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-[11px]">
        <span className="font-semibold text-ink">{label}</span>
        <span className="font-mono font-bold text-primary tabular-nums">{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-canvas-soft">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Interactive phone screen mockup reflecting KINETRA mobile companion UI states.
 */
export default function PhoneFrame({
  screen: initialScreen = 'home',
  channel = 'phone-screen-change',
  className = '',
}: PhoneFrameProps): ReactElement {
  const [screen, setScreen] = useState<PhoneScreenType>(initialScreen);
  const [live, setLive] = useState<SimulatorLiveDetail>({
    screen: initialScreen,
    podBattery: 75,
    cameraBattery: 60,
    storageLeft: '8.2 GB',
    lastSync: 'Never',
  });

  useEffect(() => {
    setScreen(initialScreen);
  }, [initialScreen]);

  useEffect(() => {
    const handleScreenChange = (event: CustomEvent<SimulatorLiveDetail>) => {
      if (!event.detail) return;
      setScreen(event.detail.screen);
      setLive((prev) => ({
        ...prev,
        ...event.detail,
      }));
    };
    window.addEventListener(channel, handleScreenChange as EventListener);
    return () => window.removeEventListener(channel, handleScreenChange as EventListener);
  }, [channel]);

  const content = useMemo(() => {
    const podBatt = live.podBattery ?? 75;
    const camBatt = live.cameraBattery ?? 60;
    const lowBattery = podBatt <= 20 || camBatt <= 20;

    switch (screen) {
      case 'charge':
        return {
          title: 'Charge & check',
          subtitle: lowBattery ? 'Low battery alert — connect USB-C' : 'Pod & camera power levels',
          body: (
            <div className="flex flex-col items-center gap-4 pt-4">
              <div className="flex gap-5">
                <BatteryIcon label="Back pod" level={podBatt} charging={!lowBattery} low={podBatt <= 20} />
                <BatteryIcon label="Chest camera" level={camBatt} charging={!lowBattery} low={camBatt <= 20} />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <LedStatus tone="connected" label="Blue = full" />
                <LedStatus tone="searching" label="Pulse = charge" />
                <LedStatus tone="alert" label="Purple = low" />
              </div>
              <p className="m-0 px-2 text-center text-[11px] text-ink/80">
                LED behaviour &amp; charge time: To be confirmed in 2027 pilot.
              </p>
            </div>
          ),
        };

      case 'app-store':
        return {
          title: 'Install KINETRA App',
          subtitle: 'iOS & Android companion',
          body: (
            <div className="flex flex-col items-center gap-3 pt-4">
              <div className="grid w-full grid-cols-2 gap-2">
                <div className="rounded-sm border border-hairline bg-canvas-soft p-3 text-center">
                  <span className="inline-block rounded-full bg-accent-purple-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent-purple">
                    Coming 2027
                  </span>
                  <p className="m-0 mt-2 text-caption font-bold text-ink">App Store</p>
                </div>
                <div className="rounded-sm border border-hairline bg-canvas-soft p-3 text-center">
                  <span className="inline-block rounded-full bg-accent-purple-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent-purple">
                    Coming 2027
                  </span>
                  <p className="m-0 mt-2 text-caption font-bold text-ink">Google Play</p>
                </div>
              </div>
              <p className="m-0 text-center text-[11px] text-ink/80">
                Included with every Gen 1 kit. No subscription.
              </p>
            </div>
          ),
        };

      case 'pair':
        return {
          title: 'Pair by Bluetooth',
          subtitle: 'Scanning for KINETRA-XXXX',
          body: (
            <div className="flex flex-col items-center gap-4 pt-3">
              <div className="flex size-24 items-center justify-center rounded-full border-2 border-primary bg-blue-soft font-mono text-body-sm font-bold text-primary">
                BLE
              </div>
              <div className="text-center">
                <p className="m-0 text-body-sm font-bold text-ink">Found: KINETRA-A7F2</p>
                <p className="m-0 mt-1 text-[11px] text-ink/80">Enter 6-digit pairing code</p>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                {['4', '8', '2', '9', '1', '0'].map((d, i) => (
                  <span
                    key={i}
                    className="inline-flex size-8 items-center justify-center rounded-[8px] border border-hairline bg-canvas-soft font-mono text-body-sm font-bold text-ink"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          ),
        };

      case 'wifi':
        return {
          title: 'Connect Wi-Fi',
          subtitle: 'For post-session 4K video upload',
          body: (
            <div className="flex flex-col gap-2 pt-3">
              {['Clubhouse Wi-Fi (2.4 GHz)', 'Home Network (2.4 GHz)', 'Phone Hotspot'].map((net, i) => (
                <div
                  key={net}
                  className={`flex items-center justify-between rounded-sm border px-3 py-2.5 ${
                    i === 0 ? 'border-primary bg-blue-soft' : 'border-hairline bg-canvas-soft'
                  }`}
                >
                  <span className="text-caption font-semibold text-ink">{net}</span>
                  <span className="font-mono text-[10px] font-bold text-primary">
                    {i === 0 ? 'Selected' : '2.4 GHz'}
                  </span>
                </div>
              ))}
              <p className="m-0 mt-1 text-center text-[11px] text-ink/80">
                5 GHz support: To be confirmed. Upload runs after play.
              </p>
            </div>
          ),
        };

      case 'calibrate':
        return {
          title: 'Calibrate sensors',
          subtitle: 'Stand still 10s • Check camera view',
          body: (
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="relative h-36 w-full overflow-hidden rounded-sm border border-hairline bg-surface-dark p-3 text-on-dark">
                <p className="m-0 font-mono text-[10px] uppercase tracking-wider text-blue-soft">
                  CHEST CAM PREVIEW
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <StatusChip
                    label={live.statusBanner?.includes('Weak GPS') ? 'GPS weak' : 'GPS fix'}
                    state={live.statusBanner?.includes('Weak GPS') ? 'weak' : 'connected'}
                  />
                  <StatusChip label="Camera level" state="connected" />
                </div>
                <p className="m-0 mt-4 font-mono text-[11px] text-blue-soft">
                  {live.statusBanner?.includes('Weak GPS')
                    ? 'Move outdoors away from roofs'
                    : 'Horizon aligned · Ready'}
                </p>
              </div>
              <div className="flex gap-2">
                <StatusChip label="Stand still 10s" state="searching" />
              </div>
            </div>
          ),
        };

      case 'record':
        return {
          title: 'Recording live',
          subtitle: 'Metrics via BLE • Video local',
          body: (
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="w-full rounded-sm bg-surface-dark p-3 text-on-dark">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-purple px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-dark">
                    <span className="size-1.5 rounded-full bg-on-dark" aria-hidden="true" />
                    REC
                  </span>
                  <span className="font-mono text-body-sm font-bold text-blue-soft tabular-nums">
                    12:34
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center font-mono">
                  <div className="rounded bg-surface-overlay p-2">
                    <span className="block text-[10px] text-blue-soft">HR (ILLUST.)</span>
                    <span className="text-body-sm font-bold">164 bpm</span>
                  </div>
                  <div className="rounded bg-surface-overlay p-2">
                    <span className="block text-[10px] text-blue-soft">SPEED (ILLUST.)</span>
                    <span className="text-body-sm font-bold">24.1 km/h</span>
                  </div>
                </div>
              </div>
            </div>
          ),
        };

      case 'sync':
        return {
          title: 'Sync & AI fusion',
          subtitle: 'Uploading over Wi-Fi',
          body: (
            <div className="flex flex-col gap-3 pt-3">
              <SyncStep label="Video upload (Wi-Fi)" progress={live.lastSync === 'Just now' ? 100 : 65} />
              <SyncStep label="Timestamp & sensor sync" progress={live.lastSync === 'Just now' ? 100 : 40} />
              <div className="mt-1 rounded-full bg-primary px-4 py-2 text-center text-caption font-semibold text-on-primary">
                {live.lastSync === 'Just now' ? 'Replay ready' : 'Syncing replay…'}
              </div>
              <p className="m-0 text-center font-mono text-[11px] text-ink/80">
                Storage left: {live.storageLeft} · Last sync: {live.lastSync}
              </p>
            </div>
          ),
        };

      case 'home':
      default:
        return {
          title: 'KINETRA. Companion',
          subtitle: live.statusBanner ?? 'Ready for setup & pairing',
          body: (
            <div className="flex flex-col items-center gap-3 pt-4 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-blue-soft font-mono text-heading-sm font-extrabold text-primary">
                KT
              </div>
              <div>
                <p className="m-0 text-body-sm font-bold text-ink">Kit status summary</p>
                <p className="m-0 mt-1 font-mono text-[11px] text-ink/80">
                  Pod {podBatt}% · Cam {camBatt}% · Free {live.storageLeft}
                </p>
                <p className="m-0 mt-0.5 font-mono text-[11px] text-primary">
                  Last sync: {live.lastSync}
                </p>
              </div>
              <div className="mt-1 w-full rounded-full bg-primary px-4 py-2.5 text-caption font-semibold text-on-primary">
                Start session
              </div>
            </div>
          ),
        };
    }
  }, [screen, live]);

  return (
    <div
      className={`relative mx-auto flex aspect-[300/540] w-[290px] max-w-full flex-col overflow-hidden rounded-[36px] border-4 border-ink/20 bg-canvas shadow-card ${className}`}
      role="region"
      aria-label={`Phone companion screen preview: ${content.title}`}
    >
      <div className="flex items-center justify-between border-b border-hairline bg-canvas-soft px-4 py-2.5">
        <span className="font-mono text-[11px] font-bold text-ink">9:41</span>
        <span className="h-1.5 w-12 rounded-full bg-ink/20" aria-hidden="true" />
        <span className="font-mono text-[10px] font-semibold text-primary">BLE · Wi-Fi</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="text-center">
          <p className="m-0 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
            COMPANION APP
          </p>
          <h3 className="m-0 mt-0.5 font-display text-heading-sm text-ink">{content.title}</h3>
          <p className="m-0 mt-0.5 text-caption text-ink/80">{content.subtitle}</p>
        </div>

        <div className="mt-3">{content.body}</div>
      </div>

      <div className="border-t border-hairline bg-canvas-soft px-4 py-2.5 text-center font-mono text-[10px] font-semibold text-ink/75">
        KINETRA. Mobile Preview (2027)
      </div>
    </div>
  );
}
