import { useEffect, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

export type GallerySlideId =
  | 'vest-diagram'
  | 'chest-camera'
  | 'chest-band'
  | 'back-pod'
  | 'replay-screen';

interface GallerySlide {
  id: GallerySlideId;
  shortLabel: string;
  title: string;
  caption: string;
  badge: string;
}

const SLIDES: readonly GallerySlide[] = [
  {
    id: 'vest-diagram',
    shortLabel: 'Front & Back',
    title: 'Front & back vest schematic',
    caption: '1 Chest AI camera · 2 Heart-rate electrodes in chest band · 3 Back sensor pod.',
    badge: 'Hardware overview',
  },
  {
    id: 'chest-camera',
    shortLabel: 'AI Camera',
    title: 'Close-up: Chest AI camera (1)',
    caption: '4K wide-angle lens with on-board AI chip, linked over the shoulder by a flex cable.',
    badge: 'Component 01',
  },
  {
    id: 'chest-band',
    shortLabel: 'Electrodes',
    title: 'Close-up: Chest band & electrodes (2)',
    caption: 'Heart-rate contact electrodes built directly into the horizontal chest band.',
    badge: 'Component 02',
  },
  {
    id: 'back-pod',
    shortLabel: 'Back Pod',
    title: 'Close-up: Back sensor pod (3)',
    caption: '10–25 Hz GPS, 9-axis motion and high-g impact sensor, ~2.5–3 h battery, BLE & Wi-Fi.',
    badge: 'Component 03',
  },
  {
    id: 'replay-screen',
    shortLabel: 'Replay View',
    title: 'Synced first-person replay view',
    caption: 'Fuses chest-camera footage with body metrics and AI coaching insights at 67:14.',
    badge: 'Illustrative replay screen',
  },
];

function SlideGraphic({
  id,
  compact = false,
}: {
  id: GallerySlideId;
  compact?: boolean;
}): ReactElement {
  switch (id) {
    case 'vest-diagram':
      return (
        <svg
          viewBox="0 0 720 380"
          width="720"
          height="380"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <text x="180" y="28" textAnchor="middle" fill="#e9f2fe" fontFamily="monospace" fontSize="14" fontWeight="700" letterSpacing="2">
            FRONT
          </text>
          <text x="540" y="28" textAnchor="middle" fill="#e9f2fe" fontFamily="monospace" fontSize="14" fontWeight="700" letterSpacing="2">
            BACK
          </text>
          <line x1="360" y1="24" x2="360" y2="356" stroke="#2b2c2f" strokeWidth="2" strokeDasharray="4 4" />

          {/* Front vest */}
          <path
            d="M110 60 L146 52 C156 84 204 84 214 52 L250 60 L282 122 L248 148 L244 338 L116 338 L112 148 L78 122 Z"
            fill="#2b2c2f"
            stroke="#4d8ced"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M146 52 C156 96 204 96 214 52" fill="none" stroke="#4d8ced" strokeOpacity="0.65" strokeWidth="2" />
          <line x1="120" y1="150" x2="122" y2="336" stroke="#4d8ced" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="240" y1="150" x2="238" y2="336" stroke="#4d8ced" strokeOpacity="0.25" strokeWidth="1.5" />

          {/* Front flex cable */}
          <path d="M180 144 C180 108 214 88 228 56" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Chest band & electrodes (2) */}
          <rect x="115" y="172" width="130" height="28" rx="4" fill="#964ac0" stroke="#f8eefe" strokeOpacity="0.6" strokeWidth="1.5" />
          <rect x="126" y="179" width="26" height="14" rx="3" fill="#f8eefe" fillOpacity="0.35" stroke="#ffffff" strokeWidth="1" />
          <rect x="208" y="179" width="26" height="14" rx="3" fill="#f8eefe" fillOpacity="0.35" stroke="#ffffff" strokeWidth="1" />
          {!compact && (
            <>
              <circle cx="144" cy="186" r="15" fill="#964ac0" stroke="#ffffff" strokeWidth="2.5" />
              <text x="144" y="191" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">2</text>
            </>
          )}

          {/* Chest camera (1) */}
          <rect x="158" y="142" width="44" height="28" rx="7" fill="#1f1f21" stroke="#4d8ced" strokeWidth="2.5" />
          <circle cx="180" cy="156" r="7.5" fill="#1868db" stroke="#ffffff" strokeWidth="1.75" />
          <circle cx="180" cy="156" r="2.5" fill="#ffffff" />
          {!compact && (
            <>
              <circle cx="216" cy="130" r="15" fill="#1868db" stroke="#ffffff" strokeWidth="2.5" />
              <text x="216" y="135" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">1</text>
            </>
          )}

          {/* Back vest */}
          <path
            d="M470 60 L506 52 C518 70 562 70 574 52 L610 60 L642 122 L608 148 L604 338 L476 338 L472 148 L438 122 Z"
            fill="#2b2c2f"
            stroke="#4d8ced"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M506 52 C518 72 562 72 574 52" fill="none" stroke="#4d8ced" strokeOpacity="0.65" strokeWidth="2" />
          <path d="M488 148 Q540 162 592 148" fill="none" stroke="#4d8ced" strokeOpacity="0.25" strokeWidth="1.5" />

          {/* Back flex cable */}
          <path d="M588 56 C580 86 558 102 548 110" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Back pod (3) */}
          <rect x="514" y="106" width="52" height="62" rx="10" fill="#1f1f21" stroke="#4d8ced" strokeWidth="2.5" />
          <line x1="528" y1="126" x2="552" y2="126" stroke="#e9f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="528" y1="137" x2="552" y2="137" stroke="#e9f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="528" y1="148" x2="552" y2="148" stroke="#e9f2fe" strokeWidth="2.5" strokeLinecap="round" />
          {!compact && (
            <>
              <circle cx="584" cy="100" r="15" fill="#1868db" stroke="#ffffff" strokeWidth="2.5" />
              <text x="584" y="105" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">3</text>
            </>
          )}
        </svg>
      );

    case 'chest-camera':
      return (
        <svg viewBox="0 0 560 360" width="560" height="360" className="block h-full w-full" aria-hidden="true">
          {/* Upper chest garment backdrop */}
          <path d="M90 360 L110 70 L215 44 C248 92 312 92 345 44 L450 70 L470 360 Z" fill="#2b2c2f" stroke="#4d8ced" strokeOpacity="0.5" strokeWidth="2" />
          {/* Over-shoulder flex cable trace */}
          <path d="M280 120 C280 82 325 56 368 42" fill="none" stroke="#4d8ced" strokeWidth="4" strokeDasharray="8 6" />
          {!compact && (
            <text x="378" y="46" fill="#e9f2fe" fontFamily="monospace" fontSize="11" fontWeight="700">
              FLEX CABLE TO BACK POD
            </text>
          )}
          {/* Camera unit housing */}
          <rect x="172" y="118" width="216" height="126" rx="22" fill="#1f1f21" stroke="#4d8ced" strokeWidth="3.5" />
          {/* Inner chassis frame & edge AI die */}
          <rect x="192" y="136" width="66" height="90" rx="10" fill="#2b2c2f" stroke="#4d8ced" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="206" y="158" width="38" height="38" rx="6" fill="#1868db" fillOpacity="0.25" stroke="#4d8ced" strokeWidth="1.5" />
          {!compact && (
            <text x="225" y="181" textAnchor="middle" fill="#e9f2fe" fontFamily="monospace" fontSize="10" fontWeight="700">
              AI CHIP
            </text>
          )}
          {/* 4K wide-angle lens assembly */}
          <circle cx="316" cy="181" r="46" fill="#1868db" fillOpacity="0.2" stroke="#4d8ced" strokeWidth="2.5" />
          <circle cx="316" cy="181" r="32" fill="#1868db" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="316" cy="181" r="14" fill="#1f1f21" stroke="#e9f2fe" strokeWidth="2" />
          <circle cx="308" cy="173" r="4.5" fill="#ffffff" fillOpacity="0.85" />
          {/* Pin 1 badge */}
          <circle cx="378" cy="120" r="16" fill="#1868db" stroke="#ffffff" strokeWidth="2.5" />
          <text x="378" y="125" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">
            1
          </text>
          {!compact && (
            <>
              <rect x="180" y="274" width="200" height="32" rx="16" fill="#2b2c2f" stroke="#4d8ced" strokeOpacity="0.55" strokeWidth="1.5" />
              <text x="280" y="295" textAnchor="middle" fill="#e9f2fe" fontFamily="monospace" fontSize="12" fontWeight="700">
                4K WIDE-ANGLE LENS · EDGE AI
              </text>
            </>
          )}
        </svg>
      );

    case 'chest-band':
      return (
        <svg viewBox="0 0 560 360" width="560" height="360" className="block h-full w-full" aria-hidden="true">
          {/* Torso fabric silhouette */}
          <rect x="65" y="40" width="430" height="280" rx="24" fill="#2b2c2f" stroke="#4d8ced" strokeOpacity="0.35" strokeWidth="2" />
          {/* Horizontal chest band */}
          <rect x="44" y="128" width="472" height="82" rx="10" fill="#964ac0" stroke="#f8eefe" strokeOpacity="0.65" strokeWidth="2.5" />
          {/* Left & Right contact electrode strips */}
          <rect x="86" y="142" width="128" height="54" rx="8" fill="#1f1f21" stroke="#ffffff" strokeWidth="2" />
          <line x1="106" y1="158" x2="194" y2="158" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />
          <line x1="106" y1="170" x2="194" y2="170" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />
          <line x1="106" y1="182" x2="194" y2="182" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />

          <rect x="346" y="142" width="128" height="54" rx="8" fill="#1f1f21" stroke="#ffffff" strokeWidth="2" />
          <line x1="366" y1="158" x2="454" y2="158" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />
          <line x1="366" y1="170" x2="454" y2="170" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />
          <line x1="366" y1="182" x2="454" y2="182" stroke="#f8eefe" strokeWidth="2.5" strokeDasharray="8 6" />

          {/* Center conductive bridge & ECG pulse trace */}
          <path
            d="M224 169 H250 L262 146 L276 196 L290 156 L300 169 H336"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Pin 2 badge */}
          <circle cx="150" cy="118" r="16" fill="#964ac0" stroke="#ffffff" strokeWidth="2.5" />
          <text x="150" y="123" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">
            2
          </text>

          {!compact && (
            <>
              <rect x="130" y="248" width="300" height="34" rx="17" fill="#1f1f21" stroke="#f8eefe" strokeOpacity="0.45" strokeWidth="1.5" />
              <text x="280" y="270" textAnchor="middle" fill="#f8eefe" fontFamily="monospace" fontSize="12" fontWeight="700">
                BUILT-IN HEART-RATE ELECTRODES
              </text>
            </>
          )}
        </svg>
      );

    case 'back-pod':
      return (
        <svg viewBox="0 0 560 360" width="560" height="360" className="block h-full w-full" aria-hidden="true">
          {/* Upper back garment section */}
          <path d="M90 360 L110 70 L215 44 C248 76 312 76 345 44 L450 70 L470 360 Z" fill="#2b2c2f" stroke="#4d8ced" strokeOpacity="0.5" strokeWidth="2" />
          {/* Pocket stitching */}
          <rect x="182" y="92" width="196" height="202" rx="22" fill="none" stroke="#4d8ced" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="6 5" />
          {/* Flex cable incoming */}
          <path d="M366 42 C348 74 328 96 316 112" fill="none" stroke="#4d8ced" strokeWidth="4" strokeDasharray="8 6" />
          {/* Back Sensor Pod housing (rounded rectangle with three horizontal lines) */}
          <rect x="210" y="110" width="140" height="166" rx="22" fill="#1f1f21" stroke="#4d8ced" strokeWidth="3.5" />
          <line x1="244" y1="158" x2="316" y2="158" stroke="#e9f2fe" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="244" y1="184" x2="316" y2="184" stroke="#e9f2fe" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="244" y1="210" x2="316" y2="210" stroke="#e9f2fe" strokeWidth="4.5" strokeLinecap="round" />
          {/* Pin 3 badge */}
          <circle cx="358" cy="108" r="16" fill="#1868db" stroke="#ffffff" strokeWidth="2.5" />
          <text x="358" y="113" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="14" fontWeight="800">
            3
          </text>
          {!compact && (
            <>
              <rect x="115" y="302" width="330" height="32" rx="16" fill="#1f1f21" stroke="#4d8ced" strokeOpacity="0.55" strokeWidth="1.5" />
              <text x="280" y="323" textAnchor="middle" fill="#e9f2fe" fontFamily="monospace" fontSize="11.5" fontWeight="700">
                10–25 HZ GPS · 9-AXIS + HIGH-G · ~2.5–3 H
              </text>
            </>
          )}
        </svg>
      );

    case 'replay-screen':
      return (
        <svg viewBox="0 0 640 360" width="640" height="360" className="block h-full w-full" aria-hidden="true">
          <rect width="640" height="360" fill="#1f1f21" />
          <rect x="0" y="72" width="640" height="30" fill="#2b2c2f" opacity="0.6" />
          <line x1="0" y1="102" x2="640" y2="102" stroke="#4d8ced" strokeOpacity="0.55" strokeWidth="1.5" />
          <polygon points="85,102 215,102 60,360 -90,360" fill="#2b2c2f" opacity="0.35" />
          <polygon points="340,102 470,102 610,360 410,360" fill="#2b2c2f" opacity="0.35" />
          <line x1="120" y1="102" x2="-40" y2="360" stroke="#e4e2e7" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="520" y1="102" x2="680" y2="360" stroke="#e4e2e7" strokeOpacity="0.28" strokeWidth="1.5" />
          <polygon points="210,102 430,102 485,186 155,186" fill="none" stroke="#e4e2e7" strokeOpacity="0.35" strokeWidth="1.5" />
          <ellipse cx="320" cy="186" rx="54" ry="18" fill="none" stroke="#e4e2e7" strokeOpacity="0.35" strokeWidth="1.5" />

          {/* Open teammate */}
          <circle cx="152" cy="158" r="24" fill="#4d8ced" fillOpacity="0.2" stroke="#4d8ced" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="152" cy="138" r="7" fill="#ffffff" />
          <path d="M142 148 h20 l3 22 h-26 z" fill="#4d8ced" />
          <line x1="146" y1="170" x2="143" y2="188" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <line x1="158" y1="170" x2="162" y2="188" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

          {/* Closing defender */}
          <circle cx="388" cy="154" r="7" fill="#f8eefe" />
          <path d="M377 164 h22 l3 23 h-28 z" fill="#964ac0" />
          <line x1="382" y1="187" x2="378" y2="206" stroke="#f8eefe" strokeWidth="3" strokeLinecap="round" />
          <line x1="394" y1="187" x2="399" y2="206" stroke="#f8eefe" strokeWidth="3" strokeLinecap="round" />

          {/* Dashed pass lane */}
          <path d="M320 330 Q235 250 166 172" fill="none" stroke="#4d8ced" strokeWidth="3.5" strokeDasharray="9 7" strokeLinecap="round" />
          <polygon points="160,165 174,169 166,180" fill="#4d8ced" />

          {/* Ball */}
          <circle cx="320" cy="336" r="14" fill="#ffffff" stroke="#1868db" strokeWidth="2" />
          <polygon points="320,327 327,333 324,341 316,341 313,333" fill="#1f1f21" />

          {/* Viewfinder corners */}
          <path d="M18 42 V18 H42" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeLinecap="square" />
          <path d="M598 18 H622 V42" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeLinecap="square" />
          <path d="M18 318 V342 H42" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeLinecap="square" />
          <path d="M598 342 H622 V318" fill="none" stroke="#4d8ced" strokeWidth="2.5" strokeLinecap="square" />

          {!compact && (
            <>
              <rect x="20" y="24" width="124" height="24" rx="12" fill="#964ac0" />
              <text x="82" y="40" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="11" fontWeight="700">
                REC · 67:14
              </text>
              <rect x="20" y="302" width="320" height="38" rx="8" fill="#2b2c2f" fillOpacity="0.92" stroke="#4d8ced" strokeOpacity="0.45" />
              <text x="34" y="325" fill="#e9f2fe" fontFamily="monospace" fontSize="11" fontWeight="700">
                ILLUSTRATIVE · 27.4 km/h · 176 bpm · 6.2 g
              </text>
            </>
          )}
        </svg>
      );
  }
}

/**
 * Product gallery with hardware diagrams, close-ups, replay preview, keyboard nav, and zoom lightbox.
 */
export default function ShopGallery(): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const stageButtonRef = useRef<HTMLButtonElement>(null);
  const zoomCloseRef = useRef<HTMLButtonElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeSlide = SLIDES[activeIndex];

  useEffect(() => {
    if (!isZoomOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      zoomCloseRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsZoomOpen(false);
        stageButtonRef.current?.focus();
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % SLIDES.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isZoomOpen]);

  function handleThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % SLIDES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + SLIDES.length) % SLIDES.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = SLIDES.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      thumbRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className="flex flex-col gap-ds-md" aria-label="KINETRA Complete Kit visual gallery">
      {/* Main Interactive Stage */}
      <div className="overflow-hidden rounded-lg border border-surface-overlay bg-surface-dark text-on-dark shadow-card">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-ds-xs border-b border-surface-overlay bg-surface-overlay/50 px-ds-lg py-ds-sm">
          <div className="flex items-center gap-ds-xs">
            <span
              className={`inline-flex items-center rounded-full px-ds-sm py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
                activeSlide.id === 'replay-screen'
                  ? 'bg-accent-purple text-on-dark'
                  : 'bg-primary text-on-primary'
              }`}
            >
              {activeSlide.badge}
            </span>
            <span className="font-mono text-caption text-blue-soft">
              {activeIndex + 1} / {SLIDES.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-surface-overlay bg-surface-overlay px-ds-sm py-1 font-mono text-caption font-semibold text-on-dark hover:border-blue-light cursor-pointer"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <span>Zoom</span>
          </button>
        </div>

        {/* Clickable Stage for Zoom */}
        <button
          ref={stageButtonRef}
          type="button"
          onClick={() => setIsZoomOpen(true)}
          aria-label={`Zoom ${activeSlide.title}`}
          className="group relative block w-full cursor-zoom-in bg-surface-dark p-ds-md text-left focus-visible:outline-none sm:p-ds-lg"
        >
          <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-surface-overlay/35">
            <SlideGraphic id={activeSlide.id} />
          </div>
          <span className="sr-only">Click to zoom in</span>
        </button>

        {/* Caption footer */}
        <div className="border-t border-surface-overlay bg-surface-overlay/35 px-ds-lg py-ds-md">
          <h2 className="m-0 font-display text-heading-sm text-on-dark">{activeSlide.title}</h2>
          <p className="m-0 mt-1 text-body-sm text-blue-soft">{activeSlide.caption}</p>
        </div>
      </div>

      {/* Thumbnail Strip with Arrow-Key Navigation */}
      <div
        role="tablist"
        aria-label="Choose product view"
        className="grid grid-cols-3 gap-ds-xs sm:grid-cols-5"
      >
        {SLIDES.map((slide, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={slide.id}
              ref={(el) => {
                thumbRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleThumbKeyDown(e, idx)}
              className={`flex flex-col items-center gap-1 rounded-sm border p-ds-xs text-center transition-colors motion-reduce:transition-none cursor-pointer ${
                isSelected
                  ? 'border-primary bg-blue-soft text-primary'
                  : 'border-hairline bg-canvas text-ink hover:bg-canvas-soft'
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-surface-dark p-1">
                <SlideGraphic id={slide.id} compact />
              </div>
              <span className="font-mono text-[11px] font-bold leading-tight">
                {slide.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lightbox Zoom Dialog */}
      {isZoomOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-ds-md sm:p-ds-xl"
            role="presentation"
          >
            <div
              className="fixed inset-0 bg-surface-dark/80 backdrop-blur-sm"
              aria-hidden="true"
              onClick={() => {
                setIsZoomOpen(false);
                stageButtonRef.current?.focus();
              }}
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="zoom-modal-title"
              className="relative z-10 flex w-full max-w-[960px] flex-col overflow-hidden rounded-lg border border-surface-overlay bg-surface-dark text-on-dark shadow-float"
            >
              <div className="flex items-center justify-between gap-ds-md border-b border-surface-overlay px-ds-lg py-ds-md">
                <div>
                  <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-blue-soft">
                    {activeSlide.badge} · {activeIndex + 1} / {SLIDES.length}
                  </p>
                  <h2 id="zoom-modal-title" className="m-0 font-display text-heading-sm text-on-dark">
                    {activeSlide.title}
                  </h2>
                </div>

                <div className="flex items-center gap-ds-xs">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                    aria-label="Previous gallery view"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-surface-overlay bg-surface-overlay text-on-dark hover:border-blue-light cursor-pointer"
                  >
                    &#8592;
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % SLIDES.length)}
                    aria-label="Next gallery view"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-surface-overlay bg-surface-overlay text-on-dark hover:border-blue-light cursor-pointer"
                  >
                    &#8594;
                  </button>
                  <button
                    ref={zoomCloseRef}
                    type="button"
                    onClick={() => {
                      setIsZoomOpen(false);
                      stageButtonRef.current?.focus();
                    }}
                    aria-label="Close zoom view"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-surface-overlay bg-surface-overlay text-on-dark hover:border-blue-light cursor-pointer"
                  >
                    &#10005;
                  </button>
                </div>
              </div>

              <div className="aspect-[16/10] w-full bg-surface-dark p-ds-md sm:p-ds-xl">
                <SlideGraphic id={activeSlide.id} />
              </div>

              <div className="border-t border-surface-overlay bg-surface-overlay/50 px-ds-lg py-ds-md">
                <p className="m-0 text-body-sm text-blue-soft">{activeSlide.caption}</p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
