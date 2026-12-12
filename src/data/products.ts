export type ShopMode = 'preorder' | 'live';
export type SubscriptionPlan = 'monthly' | 'yearly';

export interface ShopConfig {
  shopMode: ShopMode;
  depositCents: number | null;
  subscriptionEnabled: boolean;
  subscription: {
    monthly: number;
    yearly: number;
  };
}

export const SHOP_CONFIG: ShopConfig = {
  shopMode: 'preorder',
  depositCents: null,
  subscriptionEnabled: false,
  subscription: {
    monthly: 4900,
    yearly: 35000,
  },
};

export interface HardwareSpecRow {
  label: string;
  value: string;
  status: 'Planned spec' | 'Pilot pending' | 'Testing planned';
}

export const CONFIRMED_HARDWARE_SPECS: readonly HardwareSpecRow[] = [
  { label: 'Chest AI camera', value: '4K wide-angle lens, on-board AI chip', status: 'Planned spec' },
  { label: 'Heart rate', value: 'Electrodes built into the horizontal chest band', status: 'Planned spec' },
  { label: 'GPS rate', value: '10 to 25 Hz multi-constellation GPS (back pod)', status: 'Planned spec' },
  { label: 'Motion & impact', value: '9-axis motion sensor with high-g accelerometer', status: 'Planned spec' },
  { label: 'Battery', value: 'About 2.5 to 3 h per session', status: 'Planned spec' },
  { label: 'Live metrics link', value: 'Bluetooth to the mobile app', status: 'Planned spec' },
  { label: 'Video upload', value: 'Wi-Fi upload to mobile app and cloud platform', status: 'Planned spec' },
  { label: 'Camera-to-pod link', value: 'Flex cable over the shoulder', status: 'Planned spec' },
];

export const UNCONFIRMED_HARDWARE_SPECS: readonly HardwareSpecRow[] = [
  { label: 'Weight', value: 'To be confirmed in the 2027 pilot', status: 'Pilot pending' },
  { label: 'Water resistance', value: 'To be confirmed in the 2027 pilot', status: 'Pilot pending' },
  { label: 'Sizes', value: 'To be confirmed in the 2027 pilot', status: 'Pilot pending' },
  { label: 'Charging', value: 'To be confirmed in the 2027 pilot', status: 'Pilot pending' },
  { label: 'Storage', value: 'To be confirmed in the 2027 pilot', status: 'Pilot pending' },
  { label: 'CE & FIFA EPTS', value: 'Testing planned in the 2027 pilot (not certified yet)', status: 'Testing planned' },
];

export const HARDWARE_SPECS: readonly HardwareSpecRow[] = [
  ...CONFIRMED_HARDWARE_SPECS,
  ...UNCONFIRMED_HARDWARE_SPECS,
];

export const KIT_SPORTS = ['Football', 'Basketball', 'Rugby', 'Other'] as const;
export type KitSport = (typeof KIT_SPORTS)[number];

export const KIT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type KitSize = (typeof KIT_SIZES)[number];

export interface KitColourOption {
  id: 'standard' | 'custom';
  label: string;
  note: string;
}

export const KIT_COLOURS: readonly KitColourOption[] = [
  {
    id: 'standard',
    label: 'Standard',
    note: 'Core Gen 1 vest finish with cobalt hardware trim.',
  },
  {
    id: 'custom',
    label: 'Custom colour',
    note: 'Custom team/club colourway coordinated with you after reservation.',
  },
];

export interface IncludedKitItem {
  name: string;
  detail: string;
  status: 'Included' | 'To be confirmed';
}

export interface KinetraProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  priceCents: number;
  currency: 'EUR';
  vatIncluded: true;
  badgeLabel: string;
  softwareLine: string;
  summary: string;
  preorderNotice: string;
  minQty: number;
  maxQty: number;
  sports: readonly KitSport[];
  sizes: readonly KitSize[];
  colours: readonly KitColourOption[];
  clubLogoAddon: {
    label: string;
    priceLabel: string;
    helper: string;
  };
  specialEdition: {
    label: string;
    badge: string;
    disabled: true;
    note: string;
  };
  includedItems: readonly IncludedKitItem[];
}

export const KINETRA_KIT: KinetraProduct = {
  id: 'kinetra-complete-kit-gen1',
  slug: 'kinetra-complete-kit',
  sku: 'KNT-GEN1-KIT',
  name: 'KINETRA Complete Kit',
  priceCents: 79900,
  currency: 'EUR',
  vatIncluded: true,
  badgeLabel: 'Pre-order',
  softwareLine: 'No subscription. Free updates until the model generation leaves support.',
  summary:
    'AI performance vest with 4K wide-angle chest AI camera, built-in heart-rate electrodes, back GPS/IMU sensor pod, mobile app, and web platform.',
  preorderNotice:
    'Kits ship after the 2027 pilot and testing. Expected first deliveries: 2028. The deposit is refundable. (Final wording must be verified by a lawyer.)',
  minQty: 1,
  maxQty: 5,
  sports: KIT_SPORTS,
  sizes: KIT_SIZES,
  colours: KIT_COLOURS,
  clubLogoAddon: {
    label: 'Club logo add-on (optional)',
    priceLabel: 'To be confirmed',
    helper: 'Optional crest file (PNG, SVG, or PDF). Exact embroidery/print pricing confirmed before production.',
  },
  specialEdition: {
    label: 'Special edition',
    badge: 'Coming soon',
    disabled: true,
    note: 'Limited club and athlete editions follow the 2028 consumer launch.',
  },
  includedItems: [
    {
      name: 'Vest with chest band & heart-rate electrodes',
      detail: 'Performance compression vest with integrated ECG-grade chest-band electrodes.',
      status: 'Included',
    },
    {
      name: 'Chest AI camera',
      detail: '4K wide-angle lens with on-board AI chip capturing the player’s point of view.',
      status: 'Included',
    },
    {
      name: 'Back sensor pod & over-shoulder flex cable',
      detail: '10–25 Hz multi-constellation GPS, 9-axis motion, high-g impact sensor, ~2.5–3 h battery.',
      status: 'Included',
    },
    {
      name: 'KINETRA Mobile App',
      detail: 'Live Bluetooth metrics, Wi-Fi video transfer, synced replay, and personal AI coaching feedback.',
      status: 'Included',
    },
    {
      name: 'KINETRA Web Platform',
      detail: 'Dashboards for coaches, teams, and scouts with athlete-controlled data permissions.',
      status: 'Included',
    },
    {
      name: 'Free software & firmware updates',
      detail: 'Ongoing updates until the Gen 1 model generation leaves support (Gen 2 planned 2032).',
      status: 'Included',
    },
    {
      name: 'Charger',
      detail: 'Charging cable/cradle specification finalised during the 2027 hardware validation.',
      status: 'To be confirmed',
    },
    {
      name: 'Carry bag',
      detail: 'Protective travel case details finalised during the 2027 pilot.',
      status: 'To be confirmed',
    },
  ],
};

export interface PlaceholderSizeRow {
  size: KitSize;
  chestCm: string;
  waistCm: string;
  fitNote: string;
}

export const PLACEHOLDER_SIZE_GUIDE: readonly PlaceholderSizeRow[] = [
  { size: 'XS', chestCm: '78 – 84 cm', waistCm: '62 – 68 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
  { size: 'S', chestCm: '85 – 91 cm', waistCm: '69 – 75 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
  { size: 'M', chestCm: '92 – 98 cm', waistCm: '76 – 82 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
  { size: 'L', chestCm: '99 – 106 cm', waistCm: '83 – 90 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
  { size: 'XL', chestCm: '107 – 114 cm', waistCm: '91 – 98 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
  { size: 'XXL', chestCm: '115 – 123 cm', waistCm: '99 – 107 cm', fitNote: 'Placeholder — 2027 pilot fitting' },
];

export const SHOP_FAQ_ITEMS = [
  {
    id: 'shop-faq-shipping',
    category: 'Pre-order',
    question: 'When does it ship?',
    answer:
      'Kits ship after the 2027 pilot across five pilot clubs, the university validation study, and planned CE and FIFA EPTS testing. Expected first customer deliveries begin in 2028.',
  },
  {
    id: 'shop-faq-subscription',
    category: 'Pricing',
    question: 'Is there a subscription?',
    answer:
      'No. EUR 799 including VAT covers the hardware kit, mobile app, web platform, and free software updates until the Gen 1 model generation leaves support (Gen 2 is planned for 2032).',
  },
  {
    id: 'shop-faq-sports',
    category: 'Sports',
    question: 'Which sports does KINETRA support?',
    answer:
      'KINETRA is designed for multi-sport play including Football, Basketball, Rugby, and other court or pitch sports, with an initial focus on individual semi-pro and pro athletes — especially women’s teams.',
  },
  {
    id: 'shop-faq-club-logo',
    category: 'Custom',
    question: 'Can my club logo be added?',
    answer:
      'Yes. You can enable the optional club logo add-on in the buy box and attach a crest filename or choose Custom colour. Final add-on pricing is marked To be confirmed before production.',
  },
  {
    id: 'shop-faq-data',
    category: 'Privacy',
    question: 'What data is stored and who controls it?',
    answer:
      'GPS movement, 9-axis motion and impacts, heart rate, and first-person video are fused under GDPR-first safeguards. Athletes own their data in a personal data wallet, decide what to share, and can revoke access at any time.',
  },
  {
    id: 'shop-faq-refund',
    category: 'Returns',
    question: 'Can I get a refund on my reservation?',
    answer:
      'Yes. Any pre-order deposit is refundable, and final reservation terms will be verified by a lawyer before paid checkout goes live. Full post-delivery terms will be published on Delivery and returns.',
  },
] as const;

export const SHOP_TRUST_ITEMS = [
  { label: 'Secure payment', detail: 'Encrypted reservation checkout (coming for paid launch)' },
  { label: 'EU VAT included', detail: 'All displayed EUR 799 pricing includes VAT' },
  { label: 'GDPR', detail: 'Athlete-owned personal data wallet & revocable sharing' },
  { label: 'Support by email', detail: 'Direct student start-up engineering & pilot support' },
] as const;
