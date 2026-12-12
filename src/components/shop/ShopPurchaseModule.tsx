import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactElement } from 'react';
import {
  KINETRA_KIT,
  SHOP_CONFIG,
  type KitSize,
  type KitSport,
  type SubscriptionPlan,
} from '../../data/products';
import { addToCart, formatEur } from '../../lib/cartStore';
import ShopGallery from './ShopGallery';
import SizeGuideDrawer from './SizeGuideDrawer';

/**
 * Interactive product showcase combining gallery, live buy box, size guide, and sticky mobile buy bar.
 */
export default function ShopPurchaseModule(): ReactElement {
  const [sport, setSport] = useState<KitSport>('Football');
  const [size, setSize] = useState<KitSize>('M');
  const [colour, setColour] = useState<'Standard' | 'Custom colour'>('Standard');
  const [clubLogoEnabled, setClubLogoEnabled] = useState(false);
  const [clubLogoFilename, setClubLogoFilename] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [aiPlusEnabled, setAiPlusEnabled] = useState(false);
  const [aiPlusPlan, setAiPlusPlan] = useState<SubscriptionPlan>('yearly');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false);

  const sizeGuideBtnRef = useRef<HTMLButtonElement>(null);
  const primaryActionZoneRef = useRef<HTMLDivElement>(null);
  const logoInputId = useId();
  const aiPlusToggleId = useId();

  useEffect(() => {
    const target = primaryActionZoneRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const scrolledPast = entry.boundingClientRect.bottom < 0;
        setShowStickyMobileBar(!entry.isIntersecting && scrolledPast);
      },
      { threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const hardwareTotalCents = KINETRA_KIT.priceCents * quantity;
  const selectedColourObj =
    KINETRA_KIT.colours.find((item) => item.label === colour) ?? KINETRA_KIT.colours[0];

  const annualSavingsCents =
    SHOP_CONFIG.subscription.monthly * 12 - SHOP_CONFIG.subscription.yearly;
  const activeSubCents =
    SHOP_CONFIG.subscriptionEnabled && aiPlusEnabled
      ? (aiPlusPlan === 'yearly'
          ? SHOP_CONFIG.subscription.yearly
          : SHOP_CONFIG.subscription.monthly) * quantity
      : 0;

  function handleLogoFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    setClubLogoFilename(file ? file.name : null);
  }

  function handleReserve(): void {
    addToCart(
      {
        sport,
        size,
        colour,
        clubLogoEnabled,
        clubLogoFilename: clubLogoEnabled ? clubLogoFilename : null,
        aiPlusPlan: SHOP_CONFIG.subscriptionEnabled && aiPlusEnabled ? aiPlusPlan : null,
      },
      quantity,
    );
    setAddedBanner(
      `Added ${quantity} x ${KINETRA_KIT.name} (${sport}, size ${size}, ${colour}) — ${formatEur(hardwareTotalCents)} incl. VAT.`,
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-12 lg:items-start">
        {/* Left: Visual Gallery + Balanced Hardware Summary */}
        <div className="flex flex-col gap-ds-lg lg:col-span-7">
          <ShopGallery />

          {/* Numbered Legend Strip matching /kit wording */}
          <div className="grid grid-cols-1 gap-ds-sm rounded-md bg-canvas-soft p-ds-lg sm:grid-cols-3">
            <div>
              <p className="m-0 font-mono text-caption font-bold text-primary">01 / CAMERA</p>
              <p className="m-0 mt-1 text-caption text-ink">
                Chest AI camera, 4K wide-angle lens, on-board AI chip.
              </p>
            </div>
            <div>
              <p className="m-0 font-mono text-caption font-bold text-accent-purple">
                02 / ELECTRODES
              </p>
              <p className="m-0 mt-1 text-caption text-ink">
                Heart-rate electrodes built into the chest band.
              </p>
            </div>
            <div>
              <p className="m-0 font-mono text-caption font-bold text-primary">03 / BACK POD</p>
              <p className="m-0 mt-1 text-caption text-ink">
                GPS 10–25 Hz, 9-axis motion + high-g impact, ~2.5–3 h battery.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Configurator & Buy Box (ex-product-selector from DESIGN.md) */}
        <div className="lg:col-span-5">
          <div className="rounded-lg border border-hairline bg-canvas p-ds-lg shadow-card sm:p-ds-xl">
            {/* Title, Pre-order badge & Pricing */}
            <div className="flex flex-wrap items-center justify-between gap-ds-xs">
              <span className="inline-flex items-center rounded-full bg-blue-soft px-ds-sm py-1 font-mono text-caption font-semibold uppercase tracking-wider text-primary">
                {SHOP_CONFIG.shopMode === 'preorder' ? KINETRA_KIT.badgeLabel : 'Available'}
              </span>
              <span className="font-mono text-caption font-semibold text-ink/75">
                SKU: {KINETRA_KIT.sku}
              </span>
            </div>

            <h2 className="m-0 mt-ds-sm font-display text-heading-lg text-ink">
              {KINETRA_KIT.name}
            </h2>

            <div className="mt-ds-xs flex flex-wrap items-baseline gap-ds-xs">
              <span className="font-mono text-[2rem] font-extrabold leading-none tracking-tight text-ink tabular-nums">
                {formatEur(KINETRA_KIT.priceCents)}
              </span>
              <span className="font-mono text-body-sm font-semibold text-primary">
                incl. VAT
              </span>
            </div>

            <p className="m-0 mt-ds-xs text-body-sm font-medium text-ink/85">
              {KINETRA_KIT.softwareLine}
            </p>

            {/* Live Selection Summary */}
            <div
              className="mt-ds-md rounded-sm bg-canvas-soft px-ds-md py-ds-sm"
              aria-live="polite"
              data-testid="live-selection-summary"
            >
              <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
                Selected configuration
              </p>
              <p className="m-0 mt-1 text-body-sm font-semibold text-ink">
                {quantity} &times; {sport} &middot; Size {size} (placeholder) &middot; {colour}
                {clubLogoEnabled
                  ? ` + Club logo (${clubLogoFilename ?? 'upload pending'}, To be confirmed)`
                  : ''}
              </p>
              <p className="m-0 mt-1 font-mono text-caption font-bold text-primary tabular-nums">
                Hardware total: {formatEur(hardwareTotalCents)} incl. VAT
              </p>
              {SHOP_CONFIG.subscriptionEnabled && activeSubCents > 0 && (
                <p className="m-0 mt-0.5 font-mono text-caption font-semibold text-accent-purple tabular-nums">
                  AI Plus ({aiPlusPlan}): {formatEur(activeSubCents)} /{' '}
                  {aiPlusPlan === 'yearly' ? 'year' : 'month'} (separate charge)
                </p>
              )}
            </div>

            {/* Option 1: Sport */}
            <fieldset className="m-0 mt-ds-lg border-0 p-0">
              <legend className="font-mono text-caption font-bold uppercase tracking-wider text-ink">
                1. Sport
              </legend>
              <div className="mt-ds-xs grid grid-cols-2 gap-ds-xs sm:grid-cols-4">
                {KINETRA_KIT.sports.map((item) => {
                  const selected = sport === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSport(item)}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-sm border px-ds-xs py-2 text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
                        selected
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-hairline bg-canvas text-ink hover:bg-canvas-soft'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Option 2: Size + Size Guide Drawer Trigger */}
            <fieldset className="m-0 mt-ds-lg border-0 p-0">
              <div className="flex flex-wrap items-center justify-between gap-ds-xs">
                <legend className="font-mono text-caption font-bold uppercase tracking-wider text-ink">
                  2. Size (placeholder)
                </legend>
                <button
                  ref={sizeGuideBtnRef}
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={isSizeGuideOpen}
                  aria-controls="size-guide-drawer"
                  className="inline-flex min-h-[36px] items-center text-caption font-semibold text-primary underline decoration-primary underline-offset-4 hover:text-primary-hover cursor-pointer"
                >
                  Size guide (placeholders)
                </button>
              </div>
              <div className="mt-ds-xs grid grid-cols-3 gap-ds-xs sm:grid-cols-6">
                {KINETRA_KIT.sizes.map((item) => {
                  const selected = size === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSize(item)}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-sm border px-2 py-2 font-mono text-body-sm font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
                        selected
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-hairline bg-canvas text-ink hover:bg-canvas-soft'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <p className="m-0 mt-1 text-caption text-ink/75">
                Sizes are placeholders; exact garment sizing will be confirmed during the 2027 pilot.
              </p>
            </fieldset>

            {/* Option 3: Colour */}
            <fieldset className="m-0 mt-ds-lg border-0 p-0">
              <legend className="font-mono text-caption font-bold uppercase tracking-wider text-ink">
                3. Colour
              </legend>
              <div className="mt-ds-xs grid grid-cols-2 gap-ds-xs">
                {KINETRA_KIT.colours.map((option) => {
                  const selected = colour === option.label;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setColour(option.label as 'Standard' | 'Custom colour')}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-sm border px-ds-sm py-2 text-body-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer ${
                        selected
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-hairline bg-canvas text-ink hover:bg-canvas-soft'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p className="m-0 mt-1 text-caption text-ink/80">{selectedColourObj.note}</p>
            </fieldset>

            {/* Option 4: Club logo add-on */}
            <div className="mt-ds-lg rounded-sm border border-hairline bg-canvas-soft p-ds-md">
              <div className="flex items-start justify-between gap-ds-sm">
                <label
                  htmlFor="club-logo-checkbox"
                  className="flex cursor-pointer items-start gap-ds-xs text-body-sm font-semibold text-ink"
                >
                  <input
                    id="club-logo-checkbox"
                    type="checkbox"
                    checked={clubLogoEnabled}
                    onChange={(e) => setClubLogoEnabled(e.target.checked)}
                    className="mt-0.5 size-5 shrink-0 accent-primary cursor-pointer"
                  />
                  <span>{KINETRA_KIT.clubLogoAddon.label}</span>
                </label>
                <span className="shrink-0 rounded-full bg-canvas px-ds-xs py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink border border-hairline">
                  {KINETRA_KIT.clubLogoAddon.priceLabel}
                </span>
              </div>

              {clubLogoEnabled && (
                <div className="mt-ds-sm border-t border-hairline pt-ds-sm">
                  <label
                    htmlFor={logoInputId}
                    className="block font-mono text-caption font-semibold text-ink"
                  >
                    Upload club logo (optional placeholder)
                  </label>
                  <input
                    id={logoInputId}
                    type="file"
                    accept=".png,.svg,.pdf"
                    onChange={handleLogoFileChange}
                    className="mt-1.5 block w-full rounded-[10px] border border-hairline bg-canvas px-ds-sm py-2 text-caption text-ink file:mr-ds-sm file:rounded-full file:border-0 file:bg-blue-soft file:px-ds-sm file:py-1 file:text-caption file:font-semibold file:text-primary"
                  />
                  <p className="m-0 mt-1 text-caption text-ink/80">
                    {clubLogoFilename
                      ? `Attached filename: ${clubLogoFilename}`
                      : KINETRA_KIT.clubLogoAddon.helper}
                  </p>
                </div>
              )}
            </div>

            {/* Option 5: Special edition (Disabled) */}
            <div className="mt-ds-md">
              <div className="flex items-center justify-between gap-ds-xs">
                <span className="font-mono text-caption font-bold uppercase tracking-wider text-ink/80">
                  Special edition
                </span>
                <span className="inline-flex items-center rounded-full bg-accent-purple-soft px-ds-xs py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-purple">
                  {KINETRA_KIT.specialEdition.badge}
                </span>
              </div>
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="mt-ds-xs flex min-h-[44px] w-full cursor-not-allowed items-center justify-between rounded-sm border border-hairline bg-canvas-soft px-ds-md py-2 text-body-sm font-semibold text-ink/70"
              >
                <span>Limited athlete / club edition</span>
                <span className="font-mono text-caption">Unavailable for pre-order</span>
              </button>
              <p className="m-0 mt-1 text-caption text-ink/75">
                {KINETRA_KIT.specialEdition.note}
              </p>
            </div>

            {/* Conditional Feature Flag: Optional AI Plus Subscription */}
            {SHOP_CONFIG.subscriptionEnabled && (
              <div className="mt-ds-lg rounded-sm border border-accent-purple/30 bg-accent-purple-soft p-ds-md">
                <div className="flex items-center justify-between gap-ds-sm">
                  <label
                    htmlFor={aiPlusToggleId}
                    className="flex cursor-pointer items-center gap-ds-xs text-body-sm font-bold text-ink"
                  >
                    <input
                      id={aiPlusToggleId}
                      type="checkbox"
                      checked={aiPlusEnabled}
                      onChange={(e) => setAiPlusEnabled(e.target.checked)}
                      className="size-5 accent-primary cursor-pointer"
                    />
                    <span>Add AI Plus</span>
                  </label>
                  <span className="font-mono text-caption font-semibold text-accent-purple">
                    Optional
                  </span>
                </div>

                {aiPlusEnabled && (
                  <div className="mt-ds-sm grid grid-cols-1 gap-ds-xs sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={aiPlusPlan === 'monthly'}
                      onClick={() => setAiPlusPlan('monthly')}
                      className={`rounded-sm border p-ds-sm text-left text-caption cursor-pointer ${
                        aiPlusPlan === 'monthly'
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-hairline bg-canvas text-ink'
                      }`}
                    >
                      <span className="block font-bold">Monthly</span>
                      <span className="font-mono">
                        {formatEur(SHOP_CONFIG.subscription.monthly)} / month
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={aiPlusPlan === 'yearly'}
                      onClick={() => setAiPlusPlan('yearly')}
                      className={`rounded-sm border p-ds-sm text-left text-caption cursor-pointer ${
                        aiPlusPlan === 'yearly'
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-hairline bg-canvas text-ink'
                      }`}
                    >
                      <span className="block font-bold">
                        Yearly (Save {formatEur(annualSavingsCents)})
                      </span>
                      <span className="font-mono">
                        {formatEur(SHOP_CONFIG.subscription.yearly)} / year
                      </span>
                    </button>
                  </div>
                )}

                <p className="m-0 mt-ds-xs text-caption text-ink/85">
                  Hardware ({formatEur(hardwareTotalCents)} incl. VAT) and AI Plus subscription charges stay on separate invoice lines.
                </p>
              </div>
            )}

            {/* Option 6: Quantity (1 to 5) */}
            <div className="mt-ds-lg flex items-center justify-between gap-ds-md border-t border-hairline pt-ds-md">
              <div>
                <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-ink">
                  Quantity
                </p>
                <p className="m-0 text-caption text-ink/75">Limit 1 to 5 kits per order</p>
              </div>

              <div className="inline-flex items-center gap-ds-xs rounded-full border border-hairline bg-canvas p-1 shadow-pill">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(KINETRA_KIT.minQty, q - 1))}
                  disabled={quantity <= KINETRA_KIT.minQty}
                  aria-label="Decrease quantity"
                  className="inline-flex size-10 items-center justify-center rounded-full text-body-lg font-bold text-ink hover:bg-canvas-soft disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  -
                </button>
                <span
                  className="min-w-[32px] text-center font-mono text-body font-bold text-ink tabular-nums"
                  aria-live="polite"
                  data-testid="buybox-quantity"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(KINETRA_KIT.maxQty, q + 1))}
                  disabled={quantity >= KINETRA_KIT.maxQty}
                  aria-label="Increase quantity"
                  className="inline-flex size-10 items-center justify-center rounded-full text-body-lg font-bold text-ink hover:bg-canvas-soft disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div ref={primaryActionZoneRef} className="mt-ds-lg flex flex-col gap-ds-sm">
              <button
                type="button"
                onClick={handleReserve}
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-primary px-ds-xl py-ds-sm text-body font-semibold text-on-primary transition-colors hover:bg-primary-hover motion-reduce:transition-none cursor-pointer"
              >
                Reserve your kit — {formatEur(hardwareTotalCents)} incl. VAT
              </button>

              <a
                href="/pilot"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-hairline bg-canvas px-ds-xl py-ds-sm text-body font-semibold text-ink shadow-pill transition-colors hover:bg-canvas-soft motion-reduce:transition-none"
              >
                Join the pilot
              </a>
            </div>

            {addedBanner && (
              <div
                role="status"
                className="mt-ds-md rounded-sm border border-primary/30 bg-blue-soft px-ds-md py-ds-sm text-caption font-semibold text-ink"
              >
                {addedBanner}
              </div>
            )}

            {/* Mandatory Pre-order Notice */}
            <div className="mt-ds-md rounded-sm bg-canvas-soft p-ds-md">
              <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                Pre-order notice
              </p>
              <p className="m-0 mt-1 text-caption text-ink/85">{KINETRA_KIT.preorderNotice}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Size Guide Drawer */}
      <SizeGuideDrawer
        isOpen={isSizeGuideOpen}
        selectedSize={size}
        onSelectSize={(nextSize) => setSize(nextSize)}
        onClose={() => setIsSizeGuideOpen(false)}
        returnFocusTo={sizeGuideBtnRef}
      />

      {/* Sticky Mobile Buy Bar (< lg, appears only once buy box scrolls out of view) */}
      {showStickyMobileBar && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-canvas/95 px-ds-md py-ds-sm shadow-float backdrop-blur-md lg:hidden"
          role="region"
          aria-label="Quick reserve bar"
          data-testid="sticky-mobile-buy-bar"
        >
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-ds-sm">
            <div className="min-w-0">
              <p className="m-0 truncate font-display text-body-sm font-bold text-ink">
                {KINETRA_KIT.name}
              </p>
              <p className="m-0 truncate font-mono text-caption font-semibold text-primary tabular-nums">
                {formatEur(hardwareTotalCents)} incl. VAT · {sport} · {size}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReserve}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-primary px-ds-lg py-ds-xs text-body-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
            >
              Reserve your kit
            </button>
          </div>
        </div>
      )}
    </>
  );
}
