# KINETRA. Web Platform

Web application, marketing site, e-shop shell, and athlete/coach dashboard foundation for **KINETRA.** — an AI performance vest with a first-person camera.

> Source-of-truth brand & design files live in the workspace root:
> - [`../BRAND.md`](../BRAND.md)
> - [`../DESIGN.md`](../DESIGN.md)

## Commands

Run all commands from inside `dark-debris/`:

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the local Astro dev server (`http://localhost:4321`) |
| `npm run build` | Build static routes, Cloudflare Worker bundle, and sitemap to `./dist/` |
| `npm run preview` | Preview the Cloudflare Workers production build locally |
| `npm run astro -- sync` | Regenerate Astro TypeScript route/env types |

## Folder Structure

```text
../
├── BRAND.md                     # Single source of truth for KINETRA. copy, rules, and visuals
├── DESIGN.md                    # Reference layout grid, spacing, type scale, and component rules
└── dark-debris/
    ├── astro.config.mjs         # Astro 7 config (React, Sitemap, Cloudflare adapter, Tailwind v4)
    ├── public/                  # Static assets (favicon, Open Graph SVG)
    └── src/
        ├── components/
        │   ├── Header.astro
        │   ├── Footer.astro
        │   ├── MatchClockBar.astro
        │   ├── PlaceholderPage.astro
        │   ├── ui/              # Button, SectionHeader, StatTile, Card, Badge, Hotspot, FormField, Toast, Accordion, Stepper
        │   ├── sections/        # Future marketing & product story sections
        │   ├── shop/            # Future e-shop configurator & cart UI
        │   ├── auth/            # Future sign-in, registration & recovery UI
        │   └── dashboard/       # Future synced replay & telemetry UI
        ├── data/
        │   ├── products.ts      # Kit schema & disabled optional subscription flag
        │   ├── faq.ts           # Foundational FAQ placeholder entries
        │   └── metrics.ts       # Illustrative telemetry placeholders
        ├── layouts/
        │   └── BaseLayout.astro # SEO, Open Graph, canonical URL, Organization JSON-LD, shell
        ├── lib/
        │   ├── brand.ts         # Navigation, footer, compliance copy, and feature flags
        │   └── seo.ts           # Canonical URL & JSON-LD helpers
        ├── pages/               # Static by default; session/account/shop routes use prerender = false
        └── styles/
            └── global.css       # Tailwind CSS v4 CSS-first @theme tokens & base accessibility styles
```

## Environment Variables (Planned — Names Only)

Set locally in `.dev.vars` / `.env` (gitignored) or via `wrangler secret put` / `wrangler.jsonc` when later features are enabled:

- `PUBLIC_SITE_URL`
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `SESSION_SECRET`
- `AUTH_SECRET`
- `DATABASE_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`
- `R2_BUCKET_NAME`
- `ENABLE_OPTIONAL_AI_SUBSCRIPTION`

## Compliance Notes

- **Student start-up project:** Disclosed across footer and pilot/evidence pages.
- **No medical claims:** Provides workload and injury-risk insights only — not medical advice or injury prevention guarantees.
- **Testing status:** CE marking, FIFA EPTS testing, and university validation studies are planned for 2027.
- **Illustrative telemetry:** Every demo number is explicitly labeled `Illustrative`.
