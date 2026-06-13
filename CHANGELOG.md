# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.2] - 2026-06-13

### Redirect Interstitial Restored

**What happened:** Clicking a short link was immediately bouncing users to the destination
with no warning or transition. This was a regression introduced in v1.1.0 when the Vercel
proxy rule bypassed the React application entirely, making the raw Cloudflare Worker
serve a direct HTTP 302 instead of going through the frontend first.

**Why it matters:** The interstitial serves two purposes. First, it gives the user a
moment to see exactly where they are being sent before the redirect fires, so they can
decide whether to continue. Second, injecting a `no-referrer` meta policy on the
interstitial page strips the referrer header from the outgoing request, meaning the
destination website cannot see what page or platform the user clicked the link from.

### Added

- **Redirect interstitial page** — Short code paths now resolve through the React
  application instead of being proxied directly to the Cloudflare Worker. The
  `RedirectHandler` component fetches the destination URL via `GET /api/resolve/:code`,
  displays it to the user in a card UI, and auto-redirects after a 2-second countdown.
  A manual "Continue now" button is also present for immediate redirect.

- **Referrer privacy via `no-referrer` policy** — While the interstitial is mounted, a
  `<meta name="referrer" content="no-referrer">` tag is injected into `<head>`. This
  instructs the browser to omit the `Referer` header when following the redirect, so the
  destination site receives no information about where the user came from.

### Fixed

- **Vercel short code proxy rule removed** — The `/:shortcode` rewrite rule that proxied
  to the Cloudflare Worker directly has been removed from `frontend/vercel.json`. Short
  code paths now fall through to the SPA catch-all (`/(.*) -> /index.html`), letting
  React Router and `RedirectHandler` handle the flow. The worker's `GET /:code` edge
  redirect remains in place for direct hits to the worker domain.

---

## [1.1.1] - 2026-06-13

### Routing Fix — App Pages Resolving as Short Codes

**What happened:** Navigating to `/dashboard`, `/about`, `/contact`, and other app pages
resulted in a "link not found" error instead of loading the page.

**Why it happened:** The Vercel rewrite rule added in v1.1.0 used a broad alphanumeric
regex (`[A-Za-z0-9]{4,12}`) to match short codes. Route names like `dashboard` (9 chars)
and `disclaimer` (10 chars) satisfied this pattern and were incorrectly proxied to the
Cloudflare Worker, which returned a 404 since no KV entry existed for those strings.

### Fixed

- **Vercel route conflict** — All known React application routes (`/dashboard`,
  `/dashboard/links`, `/faq`, `/about`, `/contact`, `/disclaimer`, `/terms-of-service`,
  `/privacy-policy`, `/how-it-works`, `/not-found`) are now explicitly pinned to
  `/index.html` as high-priority rewrites, before the short code proxy rule is evaluated.
  Vercel processes rewrite rules top-to-bottom; this ordering guarantees app routes are
  never forwarded to the Worker.

---

## [1.1.0] - 2026-06-13

### Security Hotfix and Critical Bug Fixes

**What happened:** A prior automated security pass (external tool) made well-intentioned
changes to the Cloudflare Worker but stripped out several critical API endpoints in the
process, breaking the dashboard entirely. Separately, hardcoded Supabase credentials were
found committed to the public repository in two files.

### Security

- **Hardcoded Supabase anon key removed** from `frontend/src/utils/supabase.js` — the key
  was previously embedded in source code, committed to a public GitHub repository, and
  shipped verbatim to every user's browser in the production build. Anyone could have
  extracted it.

- **Stray test file deleted** — `test-supabase.js` contained the same hardcoded credential
  and had no purpose in the production codebase. It has been permanently removed.

- **Frontend credentials moved to environment variables** — `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_ANON_KEY` are now injected by Vercel at build time from encrypted
  environment settings. No secrets exist in the source code.

- **Supabase anon key rotated** — The exposed key (legacy `eyJhbGci...` format) was
  invalidated. Both Vercel and the Cloudflare Worker have been updated with the new
  Supabase publishable key (`sb_publishable_...` format).

### Fixed

- **Dashboard link history empty** — `GET /api/links`, `DELETE /api/links/:code`, and
  `GET /api/resolve/:code` were stripped from the Cloudflare Worker by the automated
  pass. Without these endpoints, the dashboard had no way to retrieve, display, or delete
  links. All three have been fully restored.

- **Per-user link index missing** — `POST /api/shorten` now writes the new short code into
  a `user_links:{userId}` index key in Cloudflare KV whenever an authenticated user
  shortens a URL. Without this index, `GET /api/links` had no list of codes to look up,
  meaning the dashboard would always appear empty even after shortening links.

- **Click tracking not incrementing** — Both the edge redirect handler (`GET /:code`) and
  the resolve endpoint (`GET /api/resolve/:code`) now increment the click counter via
  `ctx.waitUntil`, which runs the update asynchronously without blocking the redirect
  response.

- **Soft delete broken** — `DELETE /api/links/:code` now marks a link as `deleted: true`
  in KV rather than removing the KV entry immediately. Deleted links return HTTP 410 on
  redirect and are filtered from the dashboard. KV TTL handles physical expiration.

- **Vercel short code routing missing** — `frontend/vercel.json` had no rule to forward
  short code paths to the Cloudflare Worker. Visiting a short link on the `vercel.app`
  domain was serving `index.html` (the React app) instead of triggering a redirect.
  A regex rewrite rule for `[A-Za-z0-9]{4,12}` paths was added to proxy these requests
  to the Worker. (Note: this rule was subsequently refined in v1.1.1 and removed in v1.1.2.)

- **Orphan `master` branch removed** — A stale `master` branch was accidentally created
  on the remote during a git push. It has been deleted; `main` is the sole tracked branch.

### Regressions Introduced in This Version

- **Redirect interstitial removed unintentionally** — The Vercel rewrite rule added to
  proxy short codes to the Cloudflare Worker caused the frontend's `RedirectHandler`
  component to be bypassed. Users were sent directly via HTTP 302 with no interstitial
  page, no destination preview, and no referrer protection. Restored in v1.1.2.

- **Dashboard link history broken** — Documented above under Fixed; listed here also as
  a regression because the automated pass that introduced these changes removed endpoints
  that were present and working in v1.0.0.

### Improved

- **Google Drive CSV fallback** — If the primary Cloudflare KV database returns no links
  for a user, the dashboard now falls back to reading from the user's Google Drive CSV
  backup automatically.

- **Optimistic UI cache** — Links shortened during the current browser session are stored
  in `sessionStorage` and merged into the dashboard's link list on load, preventing an
  empty-state flash caused by KV eventual consistency delays.

---

## [1.0.0] - 2026-06-05

### Initial Public Release

This is the first official release of Shrynkly, establishing it as a premium,
high-performance, and privacy-focused URL shortener.

### Added

- **Edge Redirect Engine** — Sub-millisecond real-time proxying and redirects using a
  Vercel-to-Cloudflare architecture.
- **Authentication Pipeline** — Supabase Google OAuth integration for secure,
  frictionless user sign-in.
- **Bento-Box UI** — Hyper-premium, high-contrast dashboard with responsive layouts.
- **Framer Motion Integration** — Fluid micro-interactions and physics-based animations
  across the user interface.
- **Instant QR Code Generation** — Automated high-resolution QR code rendering for every
  shortened URL.

### Security and Privacy

- **100% Client-Side Privacy** — No PII harvesting, no hidden tracking, and no marketing
  cookies anywhere on the platform.
- **Anti-Abuse Engine** — Invisible Cloudflare Turnstile human-verification to prevent
  bot abuse.
- **Aggressive Rate Limiting** — Strict Cloudflare KV rate-limiting to protect backend
  resources.
- **Legal Compliance** — Robust global privacy documentation and reporting infrastructure.

### Open Source and Community Health

- **Licensing** — Licensed under GPL-3.0 (Copyright (c) Priyansh Bhatt).
- **Contributor Governance** — `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, and issue/PR
  templates in `.github/`.
- **Security and Support Policy** — `SECURITY.md` for vulnerability reporting and
  `SUPPORT.md` for user assistance.
- **Funding Integration** — GitHub Sponsors (`FUNDING.yml`) with a custom PhonePe QR
  code endpoint in the documentation.
