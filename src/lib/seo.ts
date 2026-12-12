import { SITE_CONFIG, SOCIAL_LINKS } from './brand';
import { KINETRA_KIT, SHOP_CONFIG } from '../data/products';

export interface SeoMetaProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  noIndex?: boolean;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export function buildCanonicalUrl(pathname: string, site?: URL): string {
  const base = site?.toString() || SITE_CONFIG.siteUrl;
  return new URL(pathname, base).toString();
}

export function buildOrganizationJsonLd(siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.brandName,
    legalName: SITE_CONFIG.legalName,
    url: siteUrl,
    description: SITE_CONFIG.oneLine,
    email: SITE_CONFIG.contactEmail,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
  };
}

export function buildWebSiteJsonLd(siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.brandName,
    url: siteUrl,
    description: SITE_CONFIG.defaultDescription,
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
    },
  };
}

export function buildProductJsonLd(siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: KINETRA_KIT.name,
    sku: KINETRA_KIT.sku,
    description: KINETRA_KIT.summary,
    brand: {
      '@type': 'Brand',
      name: SITE_CONFIG.brandName,
    },
    offers: {
      '@type': 'Offer',
      url: new URL('/shop', siteUrl).toString(),
      priceCurrency: KINETRA_KIT.currency,
      price: (KINETRA_KIT.priceCents / 100).toFixed(2),
      availability:
        SHOP_CONFIG.shopMode === 'preorder'
          ? 'https://schema.org/PreOrder'
          : 'https://schema.org/InStock',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: (KINETRA_KIT.priceCents / 100).toFixed(2),
        priceCurrency: KINETRA_KIT.currency,
        valueAddedTaxIncluded: KINETRA_KIT.vatIncluded,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.url, siteUrl).toString(),
    })),
  };
}

export function buildFAQJsonLd(faqs: FAQItem[], siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListJsonLd(items: { name: string; description: string; url: string }[], siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      description: item.description,
      url: new URL(item.url, siteUrl).toString(),
    })),
  };
}

export function buildPersonJsonLd(name: string, role: string, url: string, siteUrl: string = SITE_CONFIG.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle: role,
    worksFor: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: siteUrl,
    },
    sameAs: [url],
  };
}

export function resolvePageOgImage(pathname: string): string {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean) return '/og/home.svg';
  const slugMap: Record<string, string> = {
    kit: 'kit',
    'how-it-works': 'how-it-works',
    'replay-demo': 'replay-demo',
    shop: 'shop',
    setup: 'setup',
    pilot: 'pilot',
    about: 'about',
    roadmap: 'roadmap',
    evidence: 'evidence',
    contact: 'contact',
    support: 'support',
    faq: 'faq',
    privacy: 'privacy',
    terms: 'terms',
    cookies: 'cookies',
    'shipping-returns': 'shipping-returns',
    warranty: 'warranty',
    login: 'login',
    register: 'register',
    account: 'account',
    dashboard: 'dashboard',
    cart: 'cart',
    checkout: 'checkout',
    'forgot-password': 'forgot-password',
    'reset-password': 'reset-password',
    logout: 'logout',
    '404': '404',
    '500': '500',
  };

  if (clean.startsWith('order')) return '/og/order.svg';
  if (clean.startsWith('dashboard')) return '/og/dashboard.svg';
  return slugMap[clean] ? `/og/${slugMap[clean]}.svg` : '/og-kinetra.svg';
}

export function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', url: '/' },
  ];
  
  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    // Clean up segment for display name
    const name = segment
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    breadcrumbs.push({ name, url: currentPath });
  }
  
  return breadcrumbs;
}