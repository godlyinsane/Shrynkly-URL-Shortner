# Security Policy

Security is a core principle of Shrynkly, not an afterthought. This document outlines which versions receive security patches, how to responsibly disclose a vulnerability, and what you can expect from us in response.

---

## Supported Versions

Only the latest stable release receives active security patches. Pre-release and legacy versions are not maintained.

| Version  | Supported          | Notes                            |
| -------- | ------------------ | -------------------------------- |
| v1.1.x   | :white_check_mark: | Current release — actively patched |
| v1.0.x   | :x:                | End of life — upgrade recommended  |
| < v1.0   | :x:                | Unsupported                        |

> If you are running v1.0.x or earlier, please upgrade to v1.1.2 immediately. Several critical security regressions were identified and resolved in the v1.1.x series (see [CHANGELOG](CHANGELOG.md) for details).

---

## Security Architecture

Shrynkly is built with a security-first architecture across every layer of the stack.

### Credential Isolation

- All secrets (Supabase credentials, Cloudflare API keys, Turnstile keys, Google OAuth secrets) are stored as encrypted environment variables on Vercel and Cloudflare Workers — never in source code.
- The Supabase anon key exposed in an earlier commit has been rotated and invalidated. The new key is in the `sb_publishable_...` format and is not committed anywhere.
- Vite's `VITE_` prefix convention ensures only explicitly allowlisted variables are exposed to the browser at build time.

### Anti-Abuse Engine

- **Cloudflare Turnstile** — Invisible human-verification challenge is required before any link shortening request is accepted, preventing automated abuse.
- **KV Rate Limiting** — Aggressive rate limits are enforced at the Worker level using Cloudflare KV to protect backend resources from burst abuse.

### Edge Security

- All short code resolution is handled at the Cloudflare edge, with zero origin server exposure.
- Deleted links return HTTP 410 Gone and are never re-activated. Physical KV entry expiry is managed via TTL.
- The Cloudflare Worker validates authentication tokens on every authenticated API call before executing any read or write operation.

### Outbound Privacy

- Shrynkly injects a `no-referrer` meta policy on the redirect interstitial page before navigating away. This strips the `Referer` header from the outgoing browser request, meaning the destination site receives no information about the source of the click.

### Data Principles

- No marketing cookies, no pixel trackers, no third-party analytics scripts.
- No personally identifiable information (PII) is collected beyond what is strictly required for authentication (provided by Supabase/Google OAuth).
- Click counts are aggregated per-link and stored in Cloudflare KV — no per-user tracking or device fingerprinting is performed.

---

## Reporting a Vulnerability

If you discover a security vulnerability in Shrynkly, **do not open a public GitHub issue**. Public disclosure before a patch is available puts users at risk.

### How to Report

Send a report to: **[priyanshbhatt.dev@gmail.com](mailto:priyanshbhatt.dev@gmail.com)**

Use the subject line: `[SECURITY] Shrynkly Vulnerability Report`

### What to Include

A good report helps us triage and fix faster. Please include as much of the following as possible:

- **Description** — A clear explanation of the vulnerability and what it allows an attacker to do.
- **Reproduction steps** — A minimal, step-by-step sequence that reliably triggers the issue.
- **Environment** — Browser, OS, version of Shrynkly, and any relevant configuration.
- **Impact assessment** — What data or functionality could be compromised, and under what conditions.
- **Suggested fix** (optional) — If you have a proposed remediation, we welcome it.

---

## Response Timeline

| Stage                        | Target Timeframe    |
| ---------------------------- | ------------------- |
| Acknowledgement of report    | Within 48 hours     |
| Initial triage and severity  | Within 3 business days |
| Fix timeline communicated    | Within 5 business days |
| Patch released               | Depends on severity — critical issues are prioritized immediately |
| Security advisory published  | After patch is live |

We follow a coordinated disclosure model. You will be kept informed at each stage, and credited in the advisory if you wish.

---

## Out of Scope

The following are not considered valid security vulnerabilities for the purposes of this policy:

- Issues that require physical access to a user's device.
- Self-XSS or attacks that require the victim to execute code themselves.
- Social engineering attacks targeting Shrynkly users or contributors.
- Reports from automated scanners with no manual verification or proof of concept.
- Vulnerabilities in dependencies that have already been publicly disclosed and for which an upstream patch does not yet exist.

---

## Acknowledgements

We are grateful to the security community for responsible disclosure. Researchers who report valid vulnerabilities will be credited in the relevant GitHub Security Advisory, unless they prefer to remain anonymous.

---

*Built with ❤️ by [Priyansh Bhatt](https://github.com/thepriyanshbhatt)*
