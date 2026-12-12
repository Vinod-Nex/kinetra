import type { APIRoute } from 'astro';

export const prerender = true;

interface OgRouteMeta {
  slug: string;
  label: string;
  title: string;
  subtitle: string;
}

const OG_ROUTES: readonly OgRouteMeta[] = [
  {
    slug: 'home',
    label: '00:00 / KICK-OFF',
    title: 'See what you saw.',
    subtitle: 'AI performance vest with a first-person camera and wearable telemetry.',
  },
  {
    slug: 'kit',
    label: '18:00 / HARDWARE KIT',
    title: 'Vest, AI camera, app & web.',
    subtitle: '4K chest camera, chest-band electrodes, 10–25 Hz back sensor pod.',
  },
  {
    slug: 'how-it-works',
    label: '36:00 / PLATFORM',
    title: 'Sensor to coach.',
    subtitle: 'Record, sync, rewind, and improve with athlete-owned data (GDPR).',
  },
  {
    slug: 'replay-demo',
    label: '67:14 / REPLAY DEMO',
    title: 'First-person replay + HUD',
    subtitle: 'Illustrative player view synced second by second with body metrics.',
  },
  {
    slug: 'shop',
    label: '36:00 / E-SHOP',
    title: 'KINETRA Complete Kit — EUR 799',
    subtitle: 'Incl. VAT. Mobile app, web platform, and free updates included.',
  },
  {
    slug: 'setup',
    label: '24:00 / SETUP GUIDE',
    title: 'Connect your kit',
    subtitle: '8-step Bluetooth & Wi-Fi onboarding with live status simulator.',
  },
  {
    slug: 'pilot',
    label: '81:00 / 2027 PILOT',
    title: 'Help us test KINETRA.',
    subtitle: '5 pilot clubs and university validation study planned for 2027.',
  },
  {
    slug: 'about',
    label: '00:00 / ABOUT',
    title: 'Athletes own their game',
    subtitle: 'Student start-up project born December 2026. Evidence over hype.',
  },
  {
    slug: 'roadmap',
    label: '72:00 / ROADMAP',
    title: 'Validate first. Then scale.',
    subtitle: '2027 pilot · 2028 launch · 2029 clubs & ISPO · 2032 Gen 2.',
  },
  {
    slug: 'evidence',
    label: '54:00 / EVIDENCE',
    title: 'Credibility through results',
    subtitle: 'Pilot testing protocol, university validation, CE & FIFA EPTS plans.',
  },
  {
    slug: 'contact',
    label: '00:00 / CONTACT',
    title: 'Talk with KINETRA.',
    subtitle: 'Questions on the 2027 pilot, hardware kit, press, or partnerships.',
  },
  {
    slug: 'support',
    label: '00:00 / SUPPORT',
    title: 'Get help with KINETRA.',
    subtitle: 'Setup help, FAQs, troubleshooting, and direct student team support.',
  },
  {
    slug: 'faq',
    label: '00:00 / FAQ',
    title: 'Frequently asked questions',
    subtitle: 'Plain answers on hardware, data ownership, pricing, and 2027 testing.',
  },
  {
    slug: 'privacy',
    label: 'LEGAL / PRIVACY',
    title: 'GDPR-first athlete privacy',
    subtitle: 'Personal data wallet, consent control, and strict minor safeguards.',
  },
  {
    slug: 'terms',
    label: 'LEGAL / TERMS',
    title: 'Terms of Service',
    subtitle: 'Clear consumer terms and workload insights compliance notices.',
  },
  {
    slug: 'cookies',
    label: 'LEGAL / COOKIES',
    title: 'Cookie Policy',
    subtitle: 'Essential session cookies only by default. Privacy-first analytics.',
  },
  {
    slug: 'shipping-returns',
    label: 'SUPPORT / SHIPPING',
    title: 'Shipping & Returns',
    subtitle: 'Planned EU shipping, VAT-inclusive pricing, and 14-day withdrawal.',
  },
  {
    slug: 'warranty',
    label: 'SUPPORT / WARRANTY',
    title: 'Warranty & Free Updates',
    subtitle: 'Free updates until Gen 1 leaves support (Gen 2 planned 2032).',
  },
  {
    slug: 'login',
    label: 'AUTH / LOG IN',
    title: 'Log in to KINETRA.',
    subtitle: 'Access your personal data wallet, registered kits, and dashboards.',
  },
  {
    slug: 'register',
    label: 'AUTH / REGISTER',
    title: 'Create your account',
    subtitle: 'GDPR-first athlete onboarding with minor guardian safeguards.',
  },
  {
    slug: 'account',
    label: '56:00 / ACCOUNT',
    title: 'Account & Data Wallet',
    subtitle: 'Manage profile, kits, privacy sharing, export, and sessions.',
  },
  {
    slug: 'dashboard',
    label: '60:00 / WEB PLATFORM',
    title: 'Athlete & coach dashboard',
    subtitle: 'Synced replays, squad workload, and athlete-approved sharing.',
  },
  {
    slug: 'cart',
    label: 'E-SHOP / CART',
    title: 'Your reservation cart',
    subtitle: 'KINETRA Complete Kit pre-order summary (EUR 799 incl. VAT).',
  },
  {
    slug: 'checkout',
    label: 'E-SHOP / CHECKOUT',
    title: 'Reservation checkout',
    subtitle: 'Pre-order details ahead of 2027 pilot testing and 2028 shipping.',
  },
  {
    slug: 'order',
    label: '43:00 / ORDER',
    title: 'Order reservation status',
    subtitle: 'Protected pre-order summary for your KINETRA Complete Kit.',
  },
  {
    slug: 'forgot-password',
    label: 'AUTH / RECOVERY',
    title: 'Reset your password',
    subtitle: 'Request password recovery safely with no user enumeration.',
  },
  {
    slug: 'reset-password',
    label: 'AUTH / NEW PASSWORD',
    title: 'Set a new password',
    subtitle: 'Verify your recovery token and update your credentials.',
  },
  {
    slug: 'logout',
    label: 'AUTH / SIGN OUT',
    title: 'Signed out cleanly',
    subtitle: 'Active session and cookies cleared safely.',
  },
  {
    slug: '404',
    label: '90:00 / 404',
    title: 'Page not found',
    subtitle: 'Search KINETRA. pages or return to the main showcase.',
  },
  {
    slug: '500',
    label: '90:00 / 500',
    title: 'Server error',
    subtitle: 'Try again or contact support for assistance.',
  },
];

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function getStaticPaths() {
  return OG_ROUTES.map((route) => ({
    params: { slug: route.slug },
    props: route,
  }));
}

export const GET: APIRoute = ({ props }) => {
  const route = props as OgRouteMeta;
  const label = escapeXml(route.label);
  const title = escapeXml(route.title);
  const subtitle = escapeXml(route.subtitle);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#1f1f21" />
  <rect x="44" y="44" width="1112" height="542" rx="36" fill="#2b2c2f" stroke="#4d8ced" stroke-opacity="0.35" stroke-width="2" />
  <rect x="88" y="88" width="280" height="44" rx="22" fill="#964ac0" />
  <text x="112" y="116" fill="#ffffff" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="18" font-weight="700" letter-spacing="1.5">${label}</text>
  <text x="88" y="255" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="68" font-weight="800" letter-spacing="-1">${title}</text>
  <text x="88" y="325" fill="#e9f2fe" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="500">${subtitle}</text>
  <line x1="88" y1="470" x2="1112" y2="470" stroke="#4d8ced" stroke-opacity="0.25" stroke-width="2" />
  <text x="88" y="534" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="800">KINETRA<tspan fill="#1868db">.</tspan></text>
  <rect x="836" y="498" width="276" height="48" rx="24" fill="#1868db" />
  <text x="974" y="529" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="18" font-weight="700">AI VEST + POV REPLAY</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
