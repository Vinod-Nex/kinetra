import { useEffect, useRef, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { KINETRA_KIT, SHOP_CONFIG } from '../../data/products';
import {
  computeCartTotals,
  formatEur,
  removeFromCart,
  setCartDrawerOpen,
  updateCartQuantity,
  useCart,
} from '../../lib/cartStore';

/**
 * Header shopping cart trigger and slide-over mini-cart drawer.
 */
export default function MiniCartDrawer(): ReactElement {
  const { items, isDrawerOpen } = useCart();
  const totals = computeCartTotals(items);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isDrawerOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 10);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setCartDrawerOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = previousOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
    return undefined;
  }, [isDrawerOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setCartDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-controls="mini-cart-drawer"
        className="inline-flex min-h-[44px] items-center gap-ds-xs rounded-full border border-hairline bg-canvas px-ds-sm py-2 text-body-sm font-semibold text-ink shadow-pill transition-colors hover:bg-canvas-soft cursor-pointer whitespace-nowrap"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 7h12l1 12H5L6 7z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
        <span className="sr-only sm:not-sr-only">Cart</span>
        <span
          className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-on-primary tabular-nums"
          data-testid="cart-count-badge"
        >
          {totals.totalItems}
        </span>
        <span className="sr-only"> items, open shopping cart</span>
      </button>

      {isDrawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex justify-end"
            role="presentation"
          >
            <div
              className="fixed inset-0 bg-surface-dark/55 backdrop-blur-[2px]"
              aria-hidden="true"
              onClick={() => setCartDrawerOpen(false)}
            />

            <aside
              id="mini-cart-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mini-cart-title"
              className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-hairline bg-canvas text-ink shadow-float"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-ds-md border-b border-hairline px-ds-lg py-ds-md">
                <div>
                  <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-primary">
                    {SHOP_CONFIG.shopMode === 'preorder' ? 'PRE-ORDER CART' : 'CART'}
                  </p>
                  <h2 id="mini-cart-title" className="m-0 font-display text-heading-sm text-ink">
                    Your reservation ({totals.totalItems})
                  </h2>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close shopping cart"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto px-ds-lg py-ds-lg">
                {items.length === 0 ? (
                  <div className="rounded-md bg-canvas-soft p-ds-lg">
                    <p className="m-0 font-display text-heading-sm text-ink">Your cart is empty</p>
                    <p className="m-0 mt-ds-xs text-body-sm text-ink/85">
                      Configure the {KINETRA_KIT.name} ({formatEur(KINETRA_KIT.priceCents)} incl. VAT) on the shop page to reserve a pilot batch unit.
                    </p>
                    <a
                      href="/shop"
                      onClick={() => setCartDrawerOpen(false)}
                      className="mt-ds-md inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body-sm font-semibold text-on-primary hover:bg-primary-hover"
                    >
                      Configure your kit
                    </a>
                  </div>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-ds-md p-0">
                    {items.map((item) => (
                      <li
                        key={item.lineKey}
                        className="rounded-sm border border-hairline bg-canvas-soft p-ds-md"
                      >
                        <div className="flex items-start justify-between gap-ds-sm">
                          <div>
                            <h3 className="m-0 font-display text-body-lg font-bold text-ink">
                              {item.name}
                            </h3>
                            <p className="m-0 mt-0.5 font-mono text-caption font-semibold text-primary">
                              {formatEur(item.unitPriceCents)} incl. VAT each
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.lineKey)}
                            aria-label={`Remove ${item.name} (${item.options.sport}, size ${item.options.size}) from cart`}
                            className="inline-flex min-h-[36px] items-center rounded-full border border-hairline bg-canvas px-ds-xs py-1 text-caption font-semibold text-ink hover:bg-blue-soft cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>

                        <dl className="m-0 mt-ds-sm grid grid-cols-2 gap-x-ds-sm gap-y-1 text-caption text-ink/85">
                          <div>
                            <dt className="inline font-semibold text-ink">Sport: </dt>
                            <dd className="m-0 inline">{item.options.sport}</dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold text-ink">Size: </dt>
                            <dd className="m-0 inline">{item.options.size} (placeholder)</dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="inline font-semibold text-ink">Colour: </dt>
                            <dd className="m-0 inline">{item.options.colour}</dd>
                          </div>
                          {item.options.clubLogoEnabled && (
                            <div className="col-span-2">
                              <dt className="inline font-semibold text-ink">Club logo: </dt>
                              <dd className="m-0 inline">
                                {item.options.clubLogoFilename
                                  ? `${item.options.clubLogoFilename} (price To be confirmed)`
                                  : 'Requested (price To be confirmed)'}
                              </dd>
                            </div>
                          )}
                          {SHOP_CONFIG.subscriptionEnabled && item.options.aiPlusPlan && (
                            <div className="col-span-2">
                              <dt className="inline font-semibold text-accent-purple">AI Plus: </dt>
                              <dd className="m-0 inline">
                                {item.options.aiPlusPlan === 'yearly'
                                  ? `${formatEur(SHOP_CONFIG.subscription.yearly)} / year`
                                  : `${formatEur(SHOP_CONFIG.subscription.monthly)} / month`}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <div className="mt-ds-md flex items-center justify-between gap-ds-sm border-t border-hairline pt-ds-sm">
                          <div className="inline-flex items-center gap-1 rounded-full border border-hairline bg-canvas p-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.lineKey, item.quantity - 1)}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="inline-flex size-8 items-center justify-center rounded-full text-body-sm font-bold text-ink hover:bg-canvas-soft cursor-pointer"
                            >
                              -
                            </button>
                            <span
                              className="min-w-[28px] text-center font-mono text-body-sm font-bold text-ink tabular-nums"
                              aria-label="Quantity"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.lineKey, item.quantity + 1)}
                              disabled={item.quantity >= KINETRA_KIT.maxQty}
                              aria-label={`Increase quantity for ${item.name}`}
                              className="inline-flex size-8 items-center justify-center rounded-full text-body-sm font-bold text-ink hover:bg-canvas-soft disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <p className="m-0 font-mono text-body-sm font-bold text-ink tabular-nums">
                            {formatEur(item.unitPriceCents * item.quantity)} incl. VAT
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Drawer Footer */}
              {items.length > 0 && (
                <div className="border-t border-hairline bg-canvas-soft px-ds-lg py-ds-md">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-ds-sm">
                      <span className="text-body-sm font-semibold text-ink">
                        Hardware subtotal (incl. VAT)
                      </span>
                      <span
                        className="font-mono text-body-lg font-bold text-ink tabular-nums"
                        data-testid="cart-hardware-subtotal"
                      >
                        {formatEur(totals.hardwareSubtotalCents)} incl. VAT
                      </span>
                    </div>

                    {SHOP_CONFIG.subscriptionEnabled && totals.subscriptionMonthlyCents > 0 && (
                      <div className="flex items-baseline justify-between gap-ds-sm text-caption text-ink/85">
                        <span>Optional AI Plus (monthly)</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatEur(totals.subscriptionMonthlyCents)} / mo
                        </span>
                      </div>
                    )}

                    {SHOP_CONFIG.subscriptionEnabled && totals.subscriptionYearlyCents > 0 && (
                      <div className="flex items-baseline justify-between gap-ds-sm text-caption text-ink/85">
                        <span>Optional AI Plus (yearly)</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatEur(totals.subscriptionYearlyCents)} / yr
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="m-0 mt-ds-xs text-caption text-ink/80">
                    Kits ship after 2027 pilot &amp; testing (expected 2028). Refundable deposit.
                  </p>

                  <div className="mt-ds-md flex flex-col gap-ds-xs sm:flex-row">
                    <a
                      href="/checkout"
                      onClick={() => setCartDrawerOpen(false)}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-primary px-ds-lg py-ds-sm text-body font-semibold text-on-primary hover:bg-primary-hover"
                    >
                      Checkout
                    </a>
                    <a
                      href="/cart"
                      onClick={() => setCartDrawerOpen(false)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-hairline bg-canvas px-ds-md py-ds-sm text-body-sm font-semibold text-ink shadow-pill hover:bg-canvas-soft"
                    >
                      View cart
                    </a>
                  </div>
                </div>
              )}
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
