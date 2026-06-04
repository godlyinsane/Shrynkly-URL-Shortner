<div align="center">
  <br />
  <h1>🔗 Shrynkly</h1>
  <p>
    <strong>A premium, high-performance URL shortening platform designed for speed, privacy, and simplicity.</strong><br>
    <em>100% Free. No Ads. No Bullshit.</em>
  </p>
  <br />

  <!-- Badges -->
  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## ✨ Features

- ⚡ **Blazing Fast Edge Routing:** Built on Cloudflare Workers and KV for global, millisecond-latency redirects.
- 🔒 **Privacy-First Architecture:** Zero Personally Identifiable Information (PII) collected. No marketing trackers. No cookies.
- 🛡️ **Enterprise-Grade Anti-Abuse:** Integrated Cloudflare Turnstile human-verification and aggressive KV-based rate limiting (100 links/month).
- 🎨 **Premium Aesthetic UI:** A beautifully crafted, responsive dark-mode interface powered by TailwindCSS and Framer Motion.
- 🗑️ **Aggressive Auto-Pruning:** Links self-destruct after 3 days (anonymous) or 30 days of inactivity (authenticated) to maintain peak database performance.
- 🔑 **Seamless Authentication:** Secure magic-link and OAuth logins powered by Supabase.

---

## 🏗️ Architecture

Shrynkly utilizes a highly optimized "Vercel-to-Cloudflare" proxy architecture:
1. **Frontend (Vercel):** Hosts the static React/Vite SPA. Intercepts all `/[shortCode]` routes dynamically.
2. **Backend (Cloudflare Workers):** Vercel transparently proxies the short code to our Cloudflare Worker API.
3. **Database (Supabase):** The Worker queries Supabase, updates analytics, and returns the destination URL instantly.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account (for database/auth)
- Cloudflare account (for Workers/KV)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/thepriyanshbhatt/Shrynkly-URL-Shortner.git
   cd Shrynkly-URL-Shortner
   ```

2. **Setup the Frontend:**
   ```bash
   cd frontend
   npm install
   # Create a .env file and add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
   npm run dev
   ```

3. **Deploy the Worker:**
   ```bash
   cd ../worker
   npm install
   # Authenticate with Cloudflare
   npx wrangler login
   # Deploy to the edge
   npx wrangler deploy
   ```

---

## 📜 Legal & Compliance

Transparency is at our core. Shrynkly is fully compliant with modern privacy standards:
- [Terms of Service](./frontend/src/pages/TermsOfService.jsx)
- [Privacy Policy](./frontend/src/pages/PrivacyPolicy.jsx)
- [Disclaimer](./frontend/src/pages/Disclaimer.jsx)

---

## 👨‍💻 Author

**Priyansh Bhatt**
- GitHub: [@thepriyanshbhatt](https://github.com/thepriyanshbhatt)
- Contact: priyanshbhatt.dev@gmail.com

---

<div align="center">
  <sub>Built with ❤️ for a faster web.</sub>
</div>
