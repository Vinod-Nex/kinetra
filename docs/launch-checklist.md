# KINETRA. Pre-Launch Checklist

Follow this checklist before switching from pre-release preview (`*.workers.dev`) to public consumer launch.

## 1. Domain & DNS (Cloudflare Workers)
- [ ] Verify Cloudflare Worker deployment on `kinetra.<subdomain>.workers.dev` (brandname only — no email in Worker name).
- [ ] Add custom domains `kinetra.sport` and `www.kinetra.sport` in Cloudflare Workers Triggers / Custom Domains.
- [ ] Enable Full (Strict) TLS, HSTS, and Always Use HTTPS.
- [ ] Disable Cloudflare Auto Minify (prevents client hydration mismatch on Astro/React islands).
- [ ] Verify `https://kinetra.sport/robots.txt` and `https://kinetra.sport/sitemap-index.xml` resolve HTTP 200.

## 2. Environment Variables & Secrets
Configure all required values in Cloudflare Workers (`wrangler secret put` / Dashboard Variables):
- [ ] `PUBLIC_SITE_URL` (`https://kinetra.sport`)
- [ ] `PUBLIC_SUPABASE_URL` & `PUBLIC_SUPABASE_ANON_KEY` (disables Demo Mode cleanly)
- [ ] `SESSION_SECRET` / `AUTH_SECRET` (minimum 32-byte cryptographically random secret)
- [ ] `RESEND_API_KEY` & `CONTACT_TO_EMAIL`
- [ ] `PUBLIC_CF_ANALYTICS_TOKEN` (privacy-first analytics without cookies)
- [ ] `ENABLE_OPTIONAL_AI_SUBSCRIPTION` (keep `false` / unset unless commercial launch confirmed)

## 3. Supabase & Database Security
- [ ] Apply SQL schema and Row Level Security (`profiles`, `devices`, `consents`) from [`docs/auth.md`](./auth.md).
- [ ] Confirm Google OAuth & email confirmation redirect URLs include `https://kinetra.sport/api/auth/callback` and Worker preview domain.
- [ ] Enable email confirmation, password reset rate limits, and MFA options.
- [ ] Audit minor protection rules (`< 16` blocked, `16–17` pending guardian confirmation).

## 4. Stripe Live Switch (E-Shop)
- [ ] Confirm `SHOP_CONFIG.shopMode` (`preorder` vs `live`) in `src/data/products.ts`.
- [ ] Replace test keys with live `PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET`.
- [ ] Test a real EUR 799 (incl. VAT) refund end-to-end and verify webhook signature verification.

## 5. Legal & Compliance Sign-off (Lawyer Review Required)
- [ ] Remove draft banners from `/privacy`, `/terms`, `/cookies`, `/shipping-returns`, `/warranty`, `/about`, `/roadmap`, and `/evidence` ONLY after signed-off legal review.
- [ ] Confirm EU VAT registration, OSS scheme settings, and legal entity postal address details.
- [ ] Verify wording of pre-order refundable deposit notice on `/shop`.
- [ ] Verify zero unverified medical or injury-prevention claims across all routes and marketing copy.
- [ ] Verify pilot results on `/evidence` and CE / FIFA EPTS certifications before claiming compliance.
