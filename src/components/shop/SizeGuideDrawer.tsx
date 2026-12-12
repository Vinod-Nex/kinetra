import { useEffect, useRef, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { PLACEHOLDER_SIZE_GUIDE, type KitSize } from '../../data/products';

interface SizeGuideDrawerProps {
  isOpen: boolean;
  selectedSize: KitSize;
  onSelectSize: (size: KitSize) => void;
  onClose: () => void;
  returnFocusTo?: RefObject<HTMLButtonElement | null>;
}

/**
 * Accessible size-guide drawer displaying placeholder pilot sizing table for XS–XXL.
 */
export default function SizeGuideDrawer({
  isOpen,
  selectedSize,
  onSelectSize,
  onClose,
  returnFocusTo,
}: SizeGuideDrawerProps): ReactElement | null {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 10);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        returnFocusTo?.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose, returnFocusTo]);

  function handleClose(): void {
    onClose();
    returnFocusTo?.current?.focus();
  }

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[75] flex justify-end" role="presentation">
      <div
        className="fixed inset-0 bg-surface-dark/55 backdrop-blur-[2px]"
        aria-hidden="true"
        onClick={handleClose}
      />

      <aside
        id="size-guide-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
        className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-hairline bg-canvas text-ink shadow-float"
      >
        <div className="flex items-center justify-between gap-ds-md border-b border-hairline px-ds-lg py-ds-md">
          <div>
            <p className="m-0 font-mono text-caption font-bold uppercase tracking-wider text-accent-purple">
              PLACEHOLDER GUIDE
            </p>
            <h2 id="size-guide-title" className="m-0 font-display text-heading-sm text-ink">
              Vest size guide (XS – XXL)
            </h2>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={handleClose}
            aria-label="Close size guide"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
          >
            &#10005;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-ds-lg py-ds-lg">
          <div className="rounded-sm bg-accent-purple-soft p-ds-md text-body-sm text-ink">
            <p className="m-0 font-semibold text-accent-purple">Placeholder measurements notice</p>
            <p className="m-0 mt-1">
              These garment sizes are placeholders so you can record a preferred fit with your reservation. Exact cut and stretch grading will be confirmed in the 2027 pilot.
            </p>
          </div>

          <div className="mt-ds-lg overflow-hidden rounded-sm border border-hairline">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline bg-canvas-soft">
                  <th scope="col" className="px-ds-sm py-ds-sm font-mono text-caption font-bold uppercase tracking-wider text-ink/75">
                    Size
                  </th>
                  <th scope="col" className="px-ds-sm py-ds-sm font-mono text-caption font-bold uppercase tracking-wider text-ink/75">
                    Chest
                  </th>
                  <th scope="col" className="px-ds-sm py-ds-sm font-mono text-caption font-bold uppercase tracking-wider text-ink/75">
                    Waist
                  </th>
                  <th scope="col" className="px-ds-sm py-ds-sm font-mono text-caption font-bold uppercase tracking-wider text-ink/75">
                    Select
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {PLACEHOLDER_SIZE_GUIDE.map((row) => {
                  const isCurrent = row.size === selectedSize;
                  return (
                    <tr key={row.size} className={isCurrent ? 'bg-blue-soft/65' : 'bg-canvas'}>
                      <th scope="row" className="px-ds-sm py-ds-sm font-mono text-body-sm font-bold text-ink">
                        {row.size}
                      </th>
                      <td className="px-ds-sm py-ds-sm font-mono text-caption text-ink tabular-nums">
                        {row.chestCm}
                      </td>
                      <td className="px-ds-sm py-ds-sm font-mono text-caption text-ink tabular-nums">
                        {row.waistCm}
                      </td>
                      <td className="px-ds-sm py-ds-sm">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSize(row.size);
                            handleClose();
                          }}
                          className={`inline-flex min-h-[32px] items-center rounded-full px-ds-xs py-1 text-caption font-semibold cursor-pointer ${
                            isCurrent
                              ? 'bg-primary text-on-primary'
                              : 'border border-hairline bg-canvas text-ink hover:bg-canvas-soft'
                          }`}
                        >
                          {isCurrent ? 'Selected' : `Choose ${row.size}`}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="m-0 mt-ds-md text-caption text-ink/80">
            Fit note: Every pre-order buyer confirms final size before the 2028 batch dispatch, after 2027 pilot sizing patterns lock.
          </p>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
