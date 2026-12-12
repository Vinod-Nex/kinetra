import { useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { HARDWARE_SPECS, KINETRA_KIT } from '../../data/products';

interface ShopTab {
  id: 'overview' | 'specs' | 'software' | 'delivery' | 'warranty';
  label: string;
}

const TABS: readonly ShopTab[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'specs', label: 'Specs' },
  { id: 'software', label: 'Software' },
  { id: 'delivery', label: 'Delivery and returns' },
  { id: 'warranty', label: 'Warranty and support' },
];

/**
 * Interactive 5-tab product detail block reusing HARDWARE_SPECS and linking to dedicated pages.
 */
export default function ShopDetailsTabs(): ReactElement {
  const [activeTab, setActiveTab] = useState<ShopTab['id']>('overview');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const next = TABS[nextIndex];
      setActiveTab(next.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className="rounded-lg border border-hairline bg-canvas p-ds-lg sm:p-ds-xl">
      {/* Tablist */}
      <div
        role="tablist"
        aria-label="Product details tabs"
        className="flex flex-wrap gap-ds-xs border-b border-hairline pb-ds-md"
      >
        {TABS.map((tab, idx) => {
          const isSelected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`shop-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`shop-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`inline-flex min-h-[44px] items-center rounded-full px-ds-md py-ds-xs text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
                isSelected
                  ? 'bg-primary text-on-primary'
                  : 'border border-hairline bg-canvas-soft text-ink hover:bg-blue-soft'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="pt-ds-xl">
        {activeTab === 'overview' && (
          <div id="shop-panel-overview" role="tabpanel" aria-labelledby="shop-tab-overview">
            <h3 className="m-0 font-display text-heading-md text-ink">
              One vest that fuses body data and player point of view
            </h3>
            <p className="m-0 mt-ds-sm max-w-[70ch] text-body text-ink/85">
              {KINETRA_KIT.summary} Built first for individual semi-pro and pro athletes across football, basketball, and rugby — with strong support for women’s teams.
            </p>

            <div className="mt-ds-lg grid grid-cols-1 gap-ds-md md:grid-cols-3">
              <div className="rounded-md bg-canvas-soft p-ds-lg">
                <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-primary">
                  01 / CHEST CAMERA
                </p>
                <p className="m-0 mt-ds-xs text-body-sm font-semibold text-ink">
                  4K wide-angle lens + on-board AI chip
                </p>
                <p className="m-0 mt-1 text-caption text-ink/80">
                  Records what you actually saw before every pass, tackle, or shot.
                </p>
              </div>
              <div className="rounded-md bg-accent-purple-soft p-ds-lg">
                <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-accent-purple">
                  02 / CHEST BAND
                </p>
                <p className="m-0 mt-ds-xs text-body-sm font-semibold text-ink">
                  Built-in heart-rate electrodes
                </p>
                <p className="m-0 mt-1 text-caption text-ink/80">
                  Captures continuous cardiovascular effort without a second strap.
                </p>
              </div>
              <div className="rounded-md bg-blue-soft p-ds-lg">
                <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-primary">
                  03 / BACK POD
                </p>
                <p className="m-0 mt-ds-xs text-body-sm font-semibold text-ink">
                  10–25 Hz GPS &amp; 9-axis high-g IMU
                </p>
                <p className="m-0 mt-1 text-caption text-ink/80">
                  Logs speed, distance, impacts, and ~2.5–3 h sessions between the shoulder blades.
                </p>
              </div>
            </div>

            <div className="mt-ds-lg">
              <a
                href="/kit"
                className="inline-flex min-h-[44px] items-center gap-ds-xs font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Read the full hardware breakdown on Kit &#8594;
              </a>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div id="shop-panel-specs" role="tabpanel" aria-labelledby="shop-tab-specs">
            <div className="flex flex-col justify-between gap-ds-sm sm:flex-row sm:items-end">
              <div>
                <h3 className="m-0 font-display text-heading-md text-ink">
                  Verified hardware baseline
                </h3>
                <p className="m-0 mt-1 text-body-sm text-ink/85">
                  Shared directly from our hardware specification. Unconfirmed details stay marked for the 2027 pilot.
                </p>
              </div>
              <a
                href="/kit"
                className="inline-flex min-h-[44px] shrink-0 items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Full Kit &amp; interactive diagram &#8594;
              </a>
            </div>

            <div className="mt-ds-lg overflow-hidden rounded-md border border-hairline bg-canvas">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-hairline bg-canvas-soft">
                    <th scope="col" className="px-ds-sm py-ds-sm font-mono text-eyebrow font-bold uppercase tracking-wider text-ink/75 sm:px-ds-md">
                      Specification
                    </th>
                    <th scope="col" className="px-ds-sm py-ds-sm font-mono text-eyebrow font-bold uppercase tracking-wider text-ink/75 sm:px-ds-md">
                      Detail
                    </th>
                    <th scope="col" className="hidden px-ds-md py-ds-sm font-mono text-eyebrow font-bold uppercase tracking-wider text-ink/75 sm:table-cell">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {HARDWARE_SPECS.map((row) => (
                    <tr key={row.label} className="bg-canvas">
                      <th scope="row" className="px-ds-sm py-ds-sm align-top text-body-sm font-semibold text-ink sm:px-ds-md sm:whitespace-nowrap">
                        {row.label}
                      </th>
                      <td className="px-ds-sm py-ds-sm align-top text-body-sm text-ink/85 sm:px-ds-md">
                        <span>{row.value}</span>
                        <div className="mt-1 sm:hidden">
                          <span className="inline-flex items-center rounded-full bg-canvas-soft px-ds-xs py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
                            {row.status}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-ds-md py-ds-sm align-top whitespace-nowrap sm:table-cell">
                        <span
                          className={`inline-flex items-center rounded-full px-ds-sm py-0.5 font-mono text-caption font-semibold uppercase tracking-wider ${
                            row.status === 'Planned spec'
                              ? 'bg-accent-purple-soft text-accent-purple'
                              : row.status === 'Testing planned'
                                ? 'bg-blue-soft text-primary'
                                : 'bg-canvas-soft text-ink/80'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'software' && (
          <div id="shop-panel-software" role="tabpanel" aria-labelledby="shop-tab-software">
            <h3 className="m-0 font-display text-heading-md text-ink">
              App and web platform included — no mandatory subscription
            </h3>
            <p className="m-0 mt-ds-sm max-w-[70ch] text-body text-ink/85">
              EUR 799 incl. VAT includes both the athlete mobile app and web platform dashboards, with free updates until the Gen 1 hardware model leaves support (Gen 2 planned 2032).
            </p>

            <div className="mt-ds-lg grid grid-cols-1 gap-ds-md md:grid-cols-2">
              <div className="rounded-md bg-canvas-soft p-ds-lg">
                <h4 className="m-0 font-display text-heading-sm text-ink">Mobile app</h4>
                <p className="m-0 mt-ds-xs text-body-sm text-ink/85">
                  Receives live metrics via Bluetooth during sessions and uploads first-person 4K video via Wi-Fi for synced replay and personal AI advice on technique, workload, and injury-risk insights.
                </p>
              </div>
              <div className="rounded-md bg-canvas-soft p-ds-lg">
                <h4 className="m-0 font-display text-heading-sm text-ink">Web platform &amp; data wallet</h4>
                <p className="m-0 mt-ds-xs text-body-sm text-ink/85">
                  Dashboards for coaches, teams, and scouts. Built on GDPR-first principles: athletes own their data in a personal data wallet and control what is shared or revoked. Not a medical device.
                </p>
              </div>
            </div>

            <div className="mt-ds-lg flex flex-wrap gap-ds-md">
              <a
                href="/how-it-works"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Explore Sensor-to-Coach architecture &#8594;
              </a>
              <a
                href="/replay-demo"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Watch illustrative replay demo &#8594;
              </a>
            </div>
          </div>
        )}

        {activeTab === 'delivery' && (
          <div id="shop-panel-delivery" role="tabpanel" aria-labelledby="shop-tab-delivery">
            <h3 className="m-0 font-display text-heading-md text-ink">
              Pre-order schedule, shipping &amp; refunds
            </h3>
            <p className="m-0 mt-ds-sm max-w-[70ch] text-body text-ink/85">
              {KINETRA_KIT.preorderNotice}
            </p>
            <ul className="m-0 mt-ds-md flex list-none flex-col gap-ds-xs p-0 text-body-sm text-ink/85">
              <li>&#8226; 2027: Five pilot clubs, university validation study, and planned CE / FIFA EPTS testing.</li>
              <li>&#8226; 2028: First direct consumer dispatches via our own e-shop (final sizing confirmed prior to shipping).</li>
              <li>&#8226; Refunds: Pre-order deposits are refundable; final consumer terms will be verified by a lawyer before paid collection starts.</li>
            </ul>

            <div className="mt-ds-lg">
              <a
                href="/shipping-returns"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Read full Delivery and returns policy &#8594;
              </a>
            </div>
          </div>
        )}

        {activeTab === 'warranty' && (
          <div id="shop-panel-warranty" role="tabpanel" aria-labelledby="shop-tab-warranty">
            <h3 className="m-0 font-display text-heading-md text-ink">
              Free generation updates, warranty &amp; support
            </h3>
            <p className="m-0 mt-ds-sm max-w-[70ch] text-body text-ink/85">
              Gen 1 kits receive free app, cloud, and firmware updates until the Gen 1 generation leaves support (Gen 2 is planned for 2032). As a student start-up project, support is handled directly by our engineering team alongside pilot documentation.
            </p>

            <div className="mt-ds-lg flex flex-wrap gap-ds-md">
              <a
                href="/warranty"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Read Warranty terms &#8594;
              </a>
              <a
                href="/support"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover"
              >
                Visit Support centre &#8594;
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
