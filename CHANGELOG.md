# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
