export interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  essential: true,
  analytics: false,
  marketing: false,
};

const COOKIE_NAME = 'kinetra_cookie_consent';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

function getStoredPreferences(): CookiePreferences | null {
  if (typeof document === 'undefined') return null;
  try {
    const stored = localStorage.getItem(COOKIE_NAME);
    if (stored) {
      return JSON.parse(stored) as CookiePreferences;
    }
  } catch {}
  return null;
}

function setStoredPreferences(prefs: CookiePreferences): void {
  if (typeof document === 'undefined') return;
  try {
    localStorage.setItem(COOKIE_NAME, JSON.stringify(prefs));
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(prefs))}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax${secureFlag}`;
  } catch {}
}

function applyPreferences(prefs: CookiePreferences): void {
  // Essential: always on (session, auth, cart)
  
  // Analytics: Cloudflare Web Analytics (no personal data, no cookies)
  if (prefs.analytics) {
    // Enable Cloudflare Web Analytics beacon
    const beacon = document.querySelector('script[data-cf-beacon]');
    if (beacon) {
      (beacon as HTMLScriptElement).disabled = false;
    }
  } else {
    // Disable Cloudflare Web Analytics beacon
    const beacon = document.querySelector('script[data-cf-beacon]');
    if (beacon) {
      (beacon as HTMLScriptElement).disabled = true;
    }
  }
  
  // Marketing: future use (e.g., Meta Pixel, Google Ads)
  if (prefs.marketing) {
    // Enable marketing pixels
  } else {
    // Disable marketing pixels
  }
  
  // Dispatch event for other components to react
  window.dispatchEvent(new CustomEvent('kinetra:cookie-consent', { detail: prefs }));
}

export function initCookieConsent(): void {
  if (typeof document === 'undefined') return;

  document.addEventListener('click', (event) => {
    const trigger = (event.target as Element | null)?.closest('[data-open-cookie-prefs]');
    if (trigger) {
      openCookiePreferences();
    }
  });

  const stored = getStoredPreferences();
  if (stored) {
    applyPreferences(stored);
    return;
  }

  showBanner();
}

function showBanner(): void {
  if (document.getElementById('cookie-banner')) return;
  
  const banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Cookie consent');
  banner.setAttribute('aria-describedby', 'cookie-banner-desc');
  banner.className = 'fixed bottom-0 left-0 right-0 z-50 bg-canvas border-t border-hairline shadow-card p-ds-md lg:p-ds-lg animate-slide-up';
  banner.innerHTML = `
    <div class="container-kinetra flex flex-col gap-ds-md lg:flex-row lg:items-center lg:justify-between">
      <div id="cookie-banner-desc" class="flex flex-col gap-ds-xs">
        <p class="font-mono text-eyebrow font-bold uppercase tracking-wider text-primary m-0">Cookie preferences</p>
        <p class="text-body-sm text-ink/80 m-0 max-w-2xl">
          We use essential cookies for authentication, session, and cart. Cloudflare Web Analytics collects no personal data and uses no cookies. You can opt in to analytics and marketing cookies below.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-ds-sm">
        <button 
          type="button" 
          id="cookie-accept-all"
          class="inline-flex min-h-[44px] items-center justify-center gap-ds-xs rounded-full bg-primary text-on-primary px-ds-xl py-ds-sm font-semibold text-base leading-[1.5] tracking-[0.16px] no-underline hover:bg-primary/92 transition-colors"
        >
          Accept all
        </button>
        <button 
          type="button" 
          id="cookie-reject-all"
          class="inline-flex min-h-[44px] items-center justify-center gap-ds-xs rounded-full border border-hairline bg-canvas text-ink px-ds-xl py-ds-sm font-semibold text-base leading-[1.5] tracking-[0.16px] no-underline hover:bg-canvas-soft transition-colors shadow-pill"
        >
          Reject optional
        </button>
        <button 
          type="button" 
          id="cookie-preferences"
          class="inline-flex min-h-[44px] items-center justify-center gap-ds-xs rounded-full border border-hairline bg-canvas text-ink px-ds-xl py-ds-sm font-semibold text-base leading-[1.5] tracking-[0.16px] no-underline hover:bg-canvas-soft transition-colors shadow-pill"
        >
          Preferences
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(banner);
  
  // Add animation styles
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slide-up {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
  `;
  document.head.appendChild(style);
  
  // Event listeners
  document.getElementById('cookie-accept-all')?.addEventListener('click', () => {
    const prefs: CookiePreferences = { essential: true, analytics: true, marketing: true };
    setStoredPreferences(prefs);
    applyPreferences(prefs);
    banner.remove();
  });
  
  document.getElementById('cookie-reject-all')?.addEventListener('click', () => {
    const prefs: CookiePreferences = { essential: true, analytics: false, marketing: false };
    setStoredPreferences(prefs);
    applyPreferences(prefs);
    banner.remove();
  });
  
  document.getElementById('cookie-preferences')?.addEventListener('click', () => {
    banner.remove();
    showPreferencesModal();
  });
}

function showPreferencesModal(): void {
  if (document.getElementById('cookie-preferences-modal')) return;
  
  const stored = getStoredPreferences() || DEFAULT_PREFERENCES;
  
  const modal = document.createElement('div');
  modal.id = 'cookie-preferences-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'cookie-modal-title');
  modal.className = 'fixed inset-0 z-50';
  modal.innerHTML = `
    <div data-modal-backdrop class="fixed inset-0 bg-surface-dark/40 backdrop-blur-sm"></div>
    <div class="fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-hairline bg-canvas shadow-card overflow-y-auto">
      <div class="flex items-center justify-between border-b border-hairline p-ds-lg">
        <h2 id="cookie-modal-title" class="font-display text-heading-md font-bold text-ink m-0">Cookie preferences</h2>
        <button 
          type="button" 
          id="cookie-modal-close"
          aria-label="Close preferences"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline bg-canvas text-ink shadow-pill hover:bg-canvas-soft cursor-pointer"
        >
          <svg class="pointer-events-none" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18"></line>
            <line x1="18" y1="6" x2="6" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto p-ds-lg space-y-ds-xl">
        <!-- Essential -->
        <div class="border-b border-hairline pb-ds-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-ink m-0 mb-ds-xs">Essential cookies</p>
              <p class="text-body-sm text-ink/70 m-0">Required for authentication, session management, shopping cart, and security. Cannot be disabled.</p>
            </div>
            <label class="inline-flex items-center cursor-pointer">
              <input type="checkbox" checked disabled class="sr-only" />
              <span class="relative inline-block w-10 h-6 rounded-full bg-primary" aria-hidden="true"></span>
              <span class="sr-only">Always on</span>
            </label>
          </div>
        </div>
        
        <!-- Analytics -->
        <div class="border-b border-hairline pb-ds-lg">
          <div class="flex items-start justify-between gap-ds-md">
            <div class="flex-1">
              <p class="font-semibold text-ink m-0 mb-ds-xs">Analytics cookies</p>
              <p class="text-body-sm text-ink/70 m-0">Cloudflare Web Analytics — aggregated, non-personal usage metrics. No cookies, no personal data. Helps us improve the site.</p>
            </div>
            <label class="inline-flex items-center cursor-pointer shrink-0">
              <input 
                type="checkbox" 
                id="cookie-analytics" 
                ${stored.analytics ? 'checked' : ''} 
                class="sr-only peer"
              />
              <span class="relative inline-block w-10 h-6 rounded-full bg-canvas-soft peer-checked:bg-primary transition-colors" aria-hidden="true">
                <span class="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-full"></span>
              </span>
              <span class="sr-only">Analytics cookies</span>
            </label>
          </div>
        </div>
        
        <!-- Marketing -->
        <div>
          <div class="flex items-start justify-between gap-ds-md">
            <div class="flex-1">
              <p class="font-semibold text-ink m-0 mb-ds-xs">Marketing cookies</p>
              <p class="text-body-sm text-ink/70 m-0">Future use: personalized ads, campaign measurement (e.g., Meta Pixel, Google Ads). Not currently active.</p>
            </div>
            <label class="inline-flex items-center cursor-pointer shrink-0">
              <input 
                type="checkbox" 
                id="cookie-marketing" 
                ${stored.marketing ? 'checked' : ''} 
                class="sr-only peer"
              />
              <span class="relative inline-block w-10 h-6 rounded-full bg-canvas-soft peer-checked:bg-primary transition-colors" aria-hidden="true">
                <span class="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-full"></span>
              </span>
              <span class="sr-only">Marketing cookies</span>
            </label>
          </div>
        </div>
      </div>
      <div class="border-t border-hairline p-ds-lg flex flex-col gap-ds-sm">
        <button 
          type="button" 
          id="cookie-save-preferences"
          class="inline-flex min-h-[44px] items-center justify-center gap-ds-xs rounded-full bg-primary text-on-primary px-ds-xl py-ds-sm font-semibold text-base leading-[1.5] tracking-[0.16px] no-underline hover:bg-primary/92 transition-colors w-full"
        >
          Save preferences
        </button>
        <p class="text-caption text-ink/60 text-center m-0">
          <a href="/privacy" class="text-primary underline hover:no-underline">Privacy Policy</a> · 
          <a href="/cookies" class="text-primary underline hover:no-underline">Cookie Policy</a>
        </p>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  
  // Focus management
  const closeBtn = document.getElementById('cookie-modal-close') as HTMLButtonElement;
  const saveBtn = document.getElementById('cookie-save-preferences') as HTMLButtonElement;
  const analyticsCheckbox = document.getElementById('cookie-analytics') as HTMLInputElement;
  const marketingCheckbox = document.getElementById('cookie-marketing') as HTMLInputElement;
  
  const closeModal = () => {
    modal.remove();
    document.body.style.overflow = '';
  };
  
  closeBtn?.addEventListener('click', closeModal);
  modal.querySelector('[data-modal-backdrop]')?.addEventListener('click', closeModal);
  
  saveBtn?.addEventListener('click', () => {
    const prefs: CookiePreferences = {
      essential: true,
      analytics: analyticsCheckbox?.checked ?? false,
      marketing: marketingCheckbox?.checked ?? false,
    };
    setStoredPreferences(prefs);
    applyPreferences(prefs);
    closeModal();
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  
  // Focus first focusable element
  setTimeout(() => analyticsCheckbox?.focus(), 100);
}

// Expose for manual trigger (e.g., from Cookie Policy page)
export function openCookiePreferences(): void {
  const banner = document.getElementById('cookie-banner');
  if (banner) banner.remove();
  showPreferencesModal();
}

// Initialize on load
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCookieConsent);
  } else {
    initCookieConsent();
  }
}