export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface SocialLink {
  name: 'Instagram' | 'TikTok' | 'YouTube' | 'LinkedIn';
  href: string;
  handle: string;
}

export const SITE_CONFIG = {
  brandName: 'KINETRA.',
  legalName: 'KINETRA Student Start-up Project',
  tagline: 'See what you saw. Understand what you did. Improve what comes next.',
  oneLine:
    "KINETRA is an AI performance vest with a first-person camera. It fuses body data and the player's own view of the game into one replay.",
  defaultTitle: 'KINETRA. — AI Performance Vest & First-Person Game Replay',
  defaultDescription:
    "KINETRA fuses body data and the player's own first-person view into one replay. Built for athletes and teams. Workload and injury-risk insights, not medical advice.",
  siteUrl: 'https://kinetra.sport',
  contactEmail: 'hello@kinetra.sport',
  locale: 'en_IE',
  themeColor: '#1868db',
} as const;

export const FEATURE_FLAGS = {
  /** Disabled per BRAND.md: exists only as an unconfirmed feature flag. */
  optionalAiSubscription: false,
} as const;

export const COMPLIANCE_COPY = {
  studentProjectNotice:
    'KINETRA. is a student start-up project in active development. Hardware testing, CE marking, and FIFA EPTS testing are planned for the 2027 pilot phase.',
  nonMedicalNotice:
    'Provides workload and injury-risk insights only — not medical advice, diagnosis, or injury prevention guarantees.',
  illustrativeNotice:
    'All demo telemetry values shown on preview screens are Illustrative.',
  privacyNotice:
    'GDPR-first architecture with athlete data ownership and extra safeguards for minors.',
} as const;

export const HEADER_NAV: NavLink[] = [
  { label: 'Kit', href: '/kit' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Replay demo', href: '/replay-demo' },
  { label: 'Shop', href: '/shop' },
  { label: 'Pilot', href: '/pilot' },
  { label: 'Contact', href: '/contact' },
];

export const HEADER_ACTIONS = {
  login: { label: 'Log in', href: '/login' },
  pilot: { label: 'Join the pilot', href: '/pilot' },
} as const;

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Kit', href: '/kit' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Replay demo', href: '/replay-demo' },
      { label: 'Shop', href: '/shop' },
      { label: 'Setup', href: '/setup' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Pilot', href: '/pilot' },
      { label: 'Roadmap', href: '/roadmap' },
      { label: 'Evidence', href: '/evidence' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Support', href: '/support' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Shipping & returns', href: '/shipping-returns' },
      { label: 'Warranty', href: '/warranty' },
      { label: 'Account', href: '/account' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Cookies', href: '/cookies' },
    ],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { name: 'Instagram', href: 'https://instagram.com/kinetrasport', handle: '@kinetrasport' },
  { name: 'TikTok', href: 'https://tiktok.com/@kinetrasport', handle: '@kinetrasport' },
  { name: 'YouTube', href: 'https://youtube.com/@kinetrasport', handle: '@kinetrasport' },
  { name: 'LinkedIn', href: 'https://linkedin.com/company/kinetra-sport', handle: 'KINETRA.' },
];