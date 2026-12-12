import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import type { PhoneScreenType, SimulatorLiveDetail } from './PhoneFrame';

type DeviceState = 'searching' | 'connected' | 'weak' | 'error' | 'off';
type DeviceId = 'pod' | 'camera' | 'hr' | 'gps' | 'bluetooth' | 'wifi';

interface SimulatorState {
  devices: Record<DeviceId, DeviceState>;
  podBattery: number;
  cameraBattery: number;
  storageLeft: string;
  lastSync: string;
  screen: PhoneScreenType;
  statusBanner: string;
}

const INITIAL_STATE: SimulatorState = {
  devices: {
    pod: 'off',
    camera: 'off',
    hr: 'off',
    gps: 'off',
    bluetooth: 'off',
    wifi: 'off',
  },
  podBattery: 75,
  cameraBattery: 60,
  storageLeft: '8.2 GB',
  lastSync: 'Never',
  screen: 'home',
  statusBanner: 'Devices powered off — choose a simulation',
};

const deviceConfig: Record<DeviceId, { label: string; hasBattery: boolean; icon: ReactElement }> = {
  pod: {
    label: 'Sensor pod',
    hasBattery: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 10h8M8 14h8" />
      </svg>
    ),
  },
  camera: {
    label: 'Chest camera',
    hasBattery: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
  },
  hr: {
    label: 'Heart-rate band',
    hasBattery: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  gps: {
    label: 'GPS fix',
    hasBattery: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
      </svg>
    ),
  },
  bluetooth: {
    label: 'Bluetooth link',
    hasBattery: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M7 7l10 10-5 5V2l5 5L7 17" />
      </svg>
    ),
  },
  wifi: {
    label: 'Wi-Fi upload',
    hasBattery: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <line x1="12" y1="20" x2="12.01" y2="20" />
      </svg>
    ),
  },
};

const stateStyles: Record<DeviceState, { bg: string; text: string; border: string; dot: string }> = {
  searching: {
    bg: 'bg-canvas-soft',
    text: 'text-primary',
    border: 'border-primary/40',
    dot: 'bg-blue-light',
  },
  connected: {
    bg: 'bg-blue-soft',
    text: 'text-primary',
    border: 'border-primary/35',
    dot: 'bg-primary',
  },
  weak: {
    bg: 'bg-accent-purple-soft',
    text: 'text-accent-purple',
    border: 'border-accent-purple/35',
    dot: 'bg-accent-purple',
  },
  error: {
    bg: 'bg-accent-purple-soft',
    text: 'text-ink',
    border: 'border-accent-purple',
    dot: 'bg-accent-purple',
  },
  off: {
    bg: 'bg-canvas-soft',
    text: 'text-ink/80',
    border: 'border-hairline',
    dot: 'bg-ink/35',
  },
};

const stateLabels: Record<DeviceState, string> = {
  searching: 'Searching',
  connected: 'Connected',
  weak: 'Weak signal',
  error: 'Error',
  off: 'Off',
};

const stateIcons: Record<DeviceState, ReactElement> = {
  searching: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="animate-spin motion-reduce:animate-none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  ),
  connected: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  weak: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    </svg>
  ),
  error: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  off: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  ),
};

function emitPhoneSync(state: SimulatorState): void {
  if (typeof window === 'undefined') return;
  const detail: SimulatorLiveDetail = {
    screen: state.screen,
    podBattery: state.podBattery,
    cameraBattery: state.cameraBattery,
    storageLeft: state.storageLeft,
    lastSync: state.lastSync,
    statusBanner: state.statusBanner,
  };
  window.dispatchEvent(new CustomEvent('phone-screen-change', { detail }));
}

function DeviceChip({
  device,
  state,
  battery,
  selected,
  onClick,
}: {
  device: DeviceId;
  state: DeviceState;
  battery?: number;
  selected: boolean;
  onClick: () => void;
}) {
  const config = deviceConfig[device];
  const styles = stateStyles[state];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex min-h-[56px] w-full items-center gap-3 rounded-sm border px-3.5 py-2.5 text-left transition-all ${styles.bg} ${styles.text} ${styles.border} ${
        selected ? 'ring-2 ring-primary' : ''
      } hover:shadow-pill cursor-pointer`}
    >
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-canvas text-ink">
        {config.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-body-sm font-semibold">{config.label}</span>
          <span className={`size-2 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
        </div>
        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider">
          {stateLabels[state]}
        </span>
      </div>
      {battery !== undefined && (
        <span className="font-mono text-caption font-bold tabular-nums">{battery}%</span>
      )}
      <span className="shrink-0">{stateIcons[state]}</span>
    </button>
  );
}

/**
 * Interactive device status simulator driving both hardware status chips and PhoneFrame companion UI.
 */
export default function DeviceStatusPanel(): ReactElement {
  const [simulator, setSimulator] = useState<SimulatorState>(INITIAL_STATE);
  const [activeDevice, setActiveDevice] = useState<DeviceId>('pod');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    emitPhoneSync(simulator);
  }, [simulator]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  function schedule(fn: () => void, ms: number): void {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }

  function runSimulation(scenario: 'connect' | 'weak-gps' | 'low-battery' | 'upload' | 'reset'): void {
    clearTimers();

    if (scenario === 'reset') {
      setSimulator(INITIAL_STATE);
      return;
    }

    if (scenario === 'connect') {
      setSimulator((prev) => ({
        ...prev,
        podBattery: 75,
        cameraBattery: 60,
        screen: 'pair',
        statusBanner: 'Searching BLE & kit sensors…',
        devices: {
          pod: 'searching',
          camera: 'searching',
          hr: 'searching',
          gps: 'searching',
          bluetooth: 'searching',
          wifi: 'off',
        },
      }));

      schedule(() => {
        setSimulator((prev) => ({
          ...prev,
          screen: 'wifi',
          statusBanner: 'Bluetooth & HR locked — joining Wi-Fi…',
          devices: {
            pod: 'connected',
            camera: 'connected',
            hr: 'connected',
            gps: 'searching',
            bluetooth: 'connected',
            wifi: 'searching',
          },
        }));
      }, 900);

      schedule(() => {
        setSimulator((prev) => ({
          ...prev,
          screen: 'home',
          lastSync: 'Just now',
          statusBanner: 'All kit systems connected and ready',
          devices: {
            pod: 'connected',
            camera: 'connected',
            hr: 'connected',
            gps: 'connected',
            bluetooth: 'connected',
            wifi: 'connected',
          },
        }));
      }, 1900);
      return;
    }

    if (scenario === 'weak-gps') {
      setSimulator((prev) => ({
        ...prev,
        screen: 'calibrate',
        statusBanner: 'Weak GPS — step outdoors away from stands',
        devices: {
          ...prev.devices,
          pod: 'weak',
          camera: 'connected',
          hr: 'connected',
          bluetooth: 'connected',
          gps: 'weak',
        },
      }));
      return;
    }

    if (scenario === 'low-battery') {
      setSimulator((prev) => ({
        ...prev,
        podBattery: 12,
        cameraBattery: 8,
        screen: 'charge',
        statusBanner: 'Low battery (< 15%) — charge before match',
        devices: {
          ...prev.devices,
          pod: 'error',
          camera: 'error',
          hr: 'connected',
          bluetooth: 'connected',
        },
      }));
      return;
    }

    if (scenario === 'upload') {
      setSimulator((prev) => ({
        ...prev,
        screen: 'sync',
        storageLeft: '7.8 GB',
        lastSync: 'Syncing…',
        statusBanner: 'Uploading video over 2.4 GHz Wi-Fi…',
        devices: {
          ...prev.devices,
          pod: 'connected',
          camera: 'connected',
          bluetooth: 'connected',
          wifi: 'searching',
        },
      }));

      schedule(() => {
        setSimulator((prev) => ({
          ...prev,
          screen: 'sync',
          lastSync: 'Just now',
          statusBanner: 'Upload complete — replay aligned',
          devices: {
            ...prev.devices,
            wifi: 'connected',
          },
        }));
      }, 1400);
    }
  }

  return (
    <div className="rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
      <div className="flex flex-wrap items-center justify-between gap-ds-sm border-b border-hairline pb-ds-md">
        <div>
          <p className="m-0 font-mono text-eyebrow font-bold uppercase tracking-wider text-primary">
            DEVICE STATUS PANEL
          </p>
          <h2 className="m-0 mt-1 font-display text-heading-md text-ink">
            Live Connection Simulator
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-soft px-ds-sm py-1 font-mono text-caption font-semibold text-primary">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          Interactive simulator
        </span>
      </div>

      {/* Six Hardware/Connection Chips */}
      <div
        className="mt-ds-lg grid grid-cols-1 gap-ds-sm sm:grid-cols-2 lg:grid-cols-3"
        role="group"
        aria-label="Hardware and link status chips"
      >
        {(Object.keys(deviceConfig) as DeviceId[]).map((id) => (
          <DeviceChip
            key={id}
            device={id}
            state={simulator.devices[id]}
            battery={
              id === 'pod'
                ? simulator.podBattery
                : id === 'camera'
                  ? simulator.cameraBattery
                  : undefined
            }
            selected={activeDevice === id}
            onClick={() => setActiveDevice(id)}
          />
        ))}
      </div>

      {/* Telemetry & Storage Metrics Strip */}
      <div
        className="mt-ds-md grid grid-cols-2 gap-ds-sm rounded-md bg-canvas-soft p-ds-md sm:grid-cols-4"
        aria-live="polite"
      >
        <div>
          <p className="m-0 font-mono text-[11px] font-semibold uppercase text-ink/75">Pod battery</p>
          <p className="m-0 mt-0.5 font-mono text-body-lg font-bold text-ink tabular-nums">
            {simulator.podBattery}%
          </p>
        </div>
        <div>
          <p className="m-0 font-mono text-[11px] font-semibold uppercase text-ink/75">Camera battery</p>
          <p className="m-0 mt-0.5 font-mono text-body-lg font-bold text-ink tabular-nums">
            {simulator.cameraBattery}%
          </p>
        </div>
        <div>
          <p className="m-0 font-mono text-[11px] font-semibold uppercase text-ink/75">Storage left</p>
          <p className="m-0 mt-0.5 font-mono text-body-lg font-bold text-ink tabular-nums">
            {simulator.storageLeft}
          </p>
        </div>
        <div>
          <p className="m-0 font-mono text-[11px] font-semibold uppercase text-ink/75">Last sync</p>
          <p className="m-0 mt-0.5 font-mono text-body-sm font-bold text-primary">
            {simulator.lastSync}
          </p>
        </div>
      </div>

      {/* Simulator Controls Row */}
      <div className="mt-ds-md flex flex-wrap gap-ds-xs" role="group" aria-label="Simulation controls">
        <button
          type="button"
          onClick={() => runSimulation('connect')}
          className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-ds-md py-2 text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
        >
          Simulate connect
        </button>
        <button
          type="button"
          onClick={() => runSimulation('weak-gps')}
          className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
        >
          Simulate weak GPS
        </button>
        <button
          type="button"
          onClick={() => runSimulation('low-battery')}
          className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
        >
          Simulate low battery
        </button>
        <button
          type="button"
          onClick={() => runSimulation('upload')}
          className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-canvas px-ds-md py-2 text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
        >
          Simulate upload
        </button>
        <button
          type="button"
          onClick={() => runSimulation('reset')}
          className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-canvas-soft px-ds-md py-2 text-body-sm font-semibold text-ink hover:bg-blue-soft cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Selected Component Readout */}
      <div className="mt-ds-md rounded-sm border border-hairline bg-canvas-soft p-ds-md">
        <p className="m-0 text-body-sm font-semibold text-ink">
          {deviceConfig[activeDevice].label}:{' '}
          <span className="text-primary">{stateLabels[simulator.devices[activeDevice]]}</span>
        </p>
        <p className="m-0 mt-1 text-caption text-ink/80">
          {simulator.statusBanner}. Detailed electrical specs remain To be confirmed during the 2027 pilot.
        </p>
      </div>
    </div>
  );
}
