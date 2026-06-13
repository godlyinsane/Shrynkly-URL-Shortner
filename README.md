<a id="readme-top"></a>
<br />
<div align="center">
  <a href="https://shrynkly.vercel.app"><img src="https://github.com/thepriyanshbhatt/Shrynkly-URL-Shortner/raw/main/frontend/public/logo.png" alt="Shrynkly Logo" width="80" height="80"></a>

  <h3 align="center">Shrynkly</h3>

  <p align="center">
    The Ultimate, Privacy-Focused URL Shortener
    <br />
    <a href="https://shrynkly.vercel.app"><strong>Explore the platform »</strong></a>
    <br />
    <br />
    <a href="https://shrynkly.vercel.app">View Demo</a>
    ·
    <a href="https://github.com/thepriyanshbhatt/Shrynkly-URL-Shortner/issues">Report Bug</a>
    ·
    <a href="https://github.com/thepriyanshbhatt/Shrynkly-URL-Shortner/issues">Request Feature</a>
  </p>

  <p align="center">
    <a href="https://skillicons.dev">
      <img src="https://skillicons.dev/icons?i=react,vite,tailwind,supabase,cloudflare,vercel" alt="Tech Stack" />
    </a>
  </p>

  <p align="center">
    <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-GPL--3.0-97ca00?style=for-the-badge&labelColor=555555" alt="License" /></a>
    <a href="https://github.com/thepriyanshbhatt/Shrynkly-URL-Shortner/pulls"><img src="https://img.shields.io/badge/PRs-Welcome-97ca00?style=for-the-badge&labelColor=555555" alt="PRs Welcome" /></a>
    <img src="https://img.shields.io/badge/version-1.1.2-blue?style=for-the-badge&labelColor=555555" alt="Version 1.1.2" />
  </p>
</div>

---

## ✨ About The Project

**Shrynkly** is a premium, high-performance web application designed to redefine how you interact with links. Built with a hyper-polished, responsive aesthetic, it offers a seamless, desktop-class experience for shortening, managing, and tracking URLs directly in your browser.

Unlike other tools that harvest your data or bombard you with ads, **Shrynkly** operates with absolute privacy in mind. Your data is handled securely at the edge, ensuring maximum performance and security without compromising on power or features.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🚀 What's New — v1.1.2

> The latest build is live at [shrynkly.vercel.app](https://shrynkly.vercel.app). Here's everything that shipped in the v1.1.x series.

### Privacy-First Redirect Interstitial

Short links no longer bounce users straight to the destination. Shrynkly now shows you **exactly where you're going** before you get there.

- A card displays the destination URL with a 2-second countdown before redirecting.
- A **"Continue now"** button lets you skip the wait if you're ready.
- A `no-referrer` meta policy is injected on the interstitial page, stripping the `Referer` header from the outgoing request — so the destination site gets zero information about where you clicked the link from.

### Dashboard Link History — Fully Restored

Your shortened links now appear in your dashboard history the moment they are created. The full link management flow works end to end:

- View all your links with click counts and creation timestamps.
- Copy short URLs in one click.
- Delete links (soft-delete via HTTP 410, with KV TTL handling physical expiry).

### Security Hardening

- All Supabase credentials have been removed from source code and are now injected at build time from encrypted environment variables on Vercel and Cloudflare.
- The exposed legacy key was rotated and invalidated.
- Committed test files containing credentials have been permanently deleted.

### Routing Fixes

- App pages like `/dashboard`, `/about`, `/faq`, and `/contact` were incorrectly resolving as short codes due to a broad Vercel regex rule. These routes are now explicitly pinned before any short-code matching logic.
- The orphan `master` branch was removed; `main` is the sole tracked branch.

> See the full [CHANGELOG](CHANGELOG.md) for detailed technical notes on every version.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 💎 Key Features

- **100% Privacy Focused** — No marketing cookies, no hidden tracking, no PII harvesting. Your data is your own.
- **Redirect Interstitial** — Users see the destination and a countdown before being redirected. Referrer header is stripped for outbound privacy.
- **Hyper-Premium UI** — A stunning interface built with Tailwind CSS and Framer Motion, featuring glassmorphism and fluid micro-interactions.
- **Blazing Fast Edge Redirects** — Powered by Cloudflare Workers, ensuring sub-millisecond redirect latency globally.
- **Instant QR Codes** — Every shortened link automatically generates a crisp, high-resolution QR code.
- **Anti-Abuse Engine** — Invisible Cloudflare Turnstile human-verification and aggressive KV rate-limiting built-in.
- **Open Source** — Built for the community, by the community.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🛠 The Engine Room

We use the absolute latest web technologies to deliver native-like performance in the browser.

- [React](https://react.dev/) — The library for web and native user interfaces.
- [Vite](https://vitejs.dev/) — Next Generation Frontend Tooling.
- [Tailwind CSS](https://tailwindcss.com/) — For a modern, high-performance design system.
- [Framer Motion](https://www.framer.com/motion/) — For complex, butter-smooth animations.
- [Cloudflare Workers](https://workers.cloudflare.com/) — Powering edge computing and ultra-fast redirects.
- [Supabase](https://supabase.com/) — Open-source Firebase alternative for Auth and PostgreSQL.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js 18+ installed on your machine.
- A Supabase account and a Cloudflare account.

### Installation

1. **Fork** the repository.
2. **Clone** your fork:
   ```sh
   git clone https://github.com/YOUR_USERNAME/Shrynkly-URL-Shortner.git
   cd Shrynkly-URL-Shortner
   ```

3. **Install dependencies:**
   ```sh
   # For the frontend
   cd frontend
   npm install

   # For the worker
   cd ../worker
   npm install
   ```

4. **Set up Environment Variables:**
   ```sh
   # frontend/.env
   VITE_API_URL=http://localhost:8787
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   ```sh
   # worker/.dev.vars
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   TURNSTILE_SECRET_KEY=your_turnstile_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

5. **Start Development Server:**
   ```sh
   # In /frontend
   npm run dev

   # In /worker (separate terminal)
   npm run dev
   ```

   Open `http://localhost:5173` to view the frontend.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🤝 Contributing

Contributors are everything to us! ❤️

Shrynkly is open-source and community-driven, and together we're building the best URL shortener on the web. Big or small, every contribution you bring to the table makes a real difference.

### How to Contribute

1. Review our [Contributing Guidelines](CONTRIBUTING.md) to understand our workflow.
2. Find an open issue that interests you, or open a new one to propose an idea.
3. Fork the repository and create a feature branch (`git checkout -b feature/your-idea-name`).
4. Make your changes and commit them cleanly (`git commit -m 'feat: implement your idea'`).
5. Push your branch to your fork (`git push origin feature/your-idea-name`).
6. Submit a **Pull Request** and we'll review it together!

> **Note:** Docs are frustrating. If you see something off, please just fix it and submit a PR — you'll be saving someone a headache.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📚 Documentation Index

Everything you need to navigate our project structure and community governance.

- 📖 [Contributing Guidelines](CONTRIBUTING.md) — Learn how you can help build Shrynkly.
- ⚖️ [Community Standards](CODE_OF_CONDUCT.md) — Our commitment to an inclusive and welcoming environment.
- 📝 [Version History](CHANGELOG.md) — Track our progress and every feature drop.
- 🛡️ [Security Protocol](SECURITY.md) — How we handle data protection and vulnerability reports.
- 🆘 [Get Support](SUPPORT.md) — Need help or have a question? Reach out here.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📱 Connect with Me

I'd love to hear your feedback or discuss potential collaborations!

<p align="center">
  <a href="https://github.com/thepriyanshbhatt"><img src="https://skillicons.dev/icons?i=github" alt="GitHub" /></a>
  <a href="https://linkedin.com/in/thepriyanshbhatt"><img src="https://skillicons.dev/icons?i=linkedin" alt="LinkedIn" /></a>
  <a href="https://x.com/itspriyanshdev"><img src="https://skillicons.dev/icons?i=twitter" alt="Twitter" /></a>
  <a href="mailto:priyanshbhatt.dev@gmail.com"><img src="https://skillicons.dev/icons?i=gmail" alt="Gmail" /></a>
</p>

---

## ❤️ Supporting the Project

If you find Shrynkly useful, you can support its development by scanning the PhonePe QR code below:

<p align="center">
  <img src="phonepe-qr.png" alt="Donate via PhonePe" width="250" />
</p>

---

<p align="center">Built with ❤️ by <strong>Priyansh Bhatt</strong></p>
