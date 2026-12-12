# Changelog

All notable milestones across the KINETRA. website, e-shop, authentication, setup experience, dashboard, and deployment pipeline.

## [0.1.0] - 2026-12-10

### Added
- **Foundation & Design System (W1–W2):** Astro 7 + Cloudflare adapter, React 19, Tailwind CSS v4 CSS-first `@theme` tokens aligned to `DESIGN.md`, self-hosted `@fontsource-variable` fonts, SEO utilities, scroll match-clock progress bar, and complete 90-minute match home page (`/`).
- **Hardware Kit & Platform Story (W3–W4):** Interactive front/back vest SVG schematic (`/kit`), verified hardware baseline spec table with `To be confirmed` pilot placeholders, and mobile-responsive Sensor-to-Coach architecture & Industry 5.0 / Web 3.0 walkthrough (`/how-it-works`).
- **E-Shop & Persisted Cart (W6):** Product configurator (`/shop`) for KINETRA Complete Kit (EUR 799 incl. VAT, pre-order default, disabled AI Plus subscription flag), interactive SVG gallery + zoom modal, placeholder size-guide drawer, sticky mobile buy bar, `Product` JSON-LD, and `localStorage`-persisted header `MiniCartDrawer`.
- **Auth, Data Wallet & Account Portal (W7):** `@supabase/ssr` integration with automatic Demo Mode (`httpOnly` HMAC-signed cookie sessions), CSRF protection, login rate limiting, age safeguards (`<16` blocked, `16–17` guardian confirmation), `HeaderAuthMenu`, `/login`, `/register`, `/forgot-password`, `/reset-password`, POST `/logout`, `/account` (6 tabs including kit registration & GDPR JSON export), and `docs/auth.md`.
- **Hardware Setup Guide (W9):** Deep-linkable (`/setup#step-1..8`), keyboard-navigable, printable 8-step setup stepper paired with `DeviceStatusPanel` live simulator and `PhoneFrame` companion preview plus 10 troubleshooting guides.
- **Dashboard & Replay Demo (W5 / W8 / W10 / W11):** Synced first-person SVG pitch replay player with `uPlot` telemetry charts, Athlete/Coach/Club/Scout role dashboards, support/contact/pilot forms, and SSR API endpoints.
- **Trust, Legal, SEO & Deployment Polish (W12):** `/about` (December 2026 seminar origin & team), `/roadmap` (`Done` / `In progress` / `Planned` timeline), `/evidence` (2027 study design & notify form), lawyer-review banners across legal pages (`/privacy`, `/terms`, `/cookies`, `/shipping-returns`, `/warranty`), Cookie Consent preferences manager, branded `/404` & `/500` with live route search, per-page Open Graph SVG generation (`/og/[slug].svg`), privacy-first Cloudflare Web Analytics hook, `wrangler.jsonc` for Cloudflare Workers, `.env.example`, `.github/workflows/ci.yml`, and `docs/launch-checklist.md`.
