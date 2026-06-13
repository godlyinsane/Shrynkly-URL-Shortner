# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-06-13

### 🔒 Security Hotfix & Critical Bug Fixes

A targeted security and stability patch resolving critical vulnerabilities introduced during a prior automated fix pass, and restoring missing API functionality that caused the dashboard to stop working.

### 🛡️ Security
- **Removed hardcoded Supabase anon key** from `frontend/src/utils/supabase.js` — was previously exposed in the public repository and shipped to the browser in production builds.
- **Deleted `test-supabase.js`** — a stray test file containing hardcoded credentials that had been committed to the repository.
- **Migrated frontend credentials to Vite environment variables** — `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are now read from Vercel environment settings at build time, never hardcoded in source.
- **Rotated exposed Supabase anon key** — old key was present in git history; updated to new Supabase publishable key format across both Vercel and Cloudflare Worker environments.

### 🐛 Fixed
- **Dashboard link history broken** — `GET /api/links`, `DELETE /api/links/:code`, and `GET /api/resolve/:code` endpoints were stripped from the Cloudflare Worker during a prior automated security pass. All three endpoints have been fully restored.
- **Per-user link index in KV** — `POST /api/shorten` now maintains a `user_links:{userId}` index in Cloudflare KV so authenticated users' links are retrievable from the dashboard.
- **Click tracking restored** — Both the edge redirect handler (`GET /:code`) and the resolve API (`GET /api/resolve/:code`) now increment the click counter asynchronously via `ctx.waitUntil`.
- **Soft delete working correctly** — `DELETE /api/links/:code` marks links as `deleted: true` in KV; deleted links return 404 on redirect and are filtered out of the dashboard.
- **Vercel routing for short codes** — `frontend/vercel.json` was missing the proxy rule for short codes entirely. Added a regex rewrite (`[A-Za-z0-9]{4,12}`) that proxies short code paths to the Cloudflare Worker while leaving real app routes (`/dashboard`, `/login`, etc.) to the React SPA.
- **Stray `master` branch removed** — Deleted orphan remote `master` branch from GitHub that was created during a git push mishap, keeping the repository clean on a single `main` branch.

### ⚡ Improved
- **Google Drive CSV fallback** — Dashboard gracefully falls back to the user's Google Drive CSV backup when the primary KV database returns no links.
- **Optimistic UI cache** — `sessionStorage` pending links cache merges with KV results on dashboard load, preventing the flash of empty state immediately after shortening a URL.

---

## [1.0.0] - 2026-06-05

### 🎉 Initial Public Release

This is the very first official release of Shrynkly, establishing it as a premium, high-performance, and privacy-focused URL shortener. 

### ✨ Added (Features & Functionality)
- **Edge Redirect Engine:** Implemented sub-millisecond real-time proxying and redirects using Vercel-to-Cloudflare architecture.
- **Authentication Pipeline:** Fully integrated Supabase Google OAuth for secure, frictionless user sign-ins.
- **Bento-Box UI:** Designed and shipped a hyper-premium, high-contrast dashboard with responsive layouts.
- **Framer Motion Integration:** Added fluid micro-interactions and smooth physics-based animations across the user interface.
- **Instant QR Code Generation:** Added automated high-resolution QR code rendering for every shortened URL.

### 🛡️ Security & Privacy
- **100% Client-Side Privacy:** Ensured no PII harvesting, no hidden tracking, and no marketing cookies are used anywhere on the platform.
- **Anti-Abuse Engine:** Implemented invisible Cloudflare Turnstile human-verification to prevent bot abuse.
- **Aggressive Rate Limiting:** Built out strict Cloudflare KV rate-limiting to protect backend resources.
- **Legal Compliance:** Integrated robust global privacy documentation and reporting infrastructure.

### 💼 Open Source & Community Health
- **Licensing:** Licensed the entire project under the GPL-3.0 License (Copyright © Priyansh Bhatt).
- **Contributor Governance:** Established `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, and strict issue/PR templates in `.github/`.
- **Security & Support Policy:** Created `SECURITY.md` for vulnerability reporting and `SUPPORT.md` for user assistance.
- **Funding Integration:** Set up GitHub Sponsors (`FUNDING.yml`) with a custom PhonePe QR code endpoint in the documentation.
