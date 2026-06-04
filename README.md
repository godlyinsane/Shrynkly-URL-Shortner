<div align="center">

# ⚡ Shrynkly

*Long URLs were a mistake. Shrynkly fixes that.*

[![Live Demo](https://img.shields.io/badge/Live_Demo-shrynkly.vercel.app-1A1A1A?style=for-the-badge&logo=vercel)](https://shrynkly.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-v1.0.0-success.svg?style=for-the-badge)]()
<!-- TODO: Add GitHub Last Commit badge once repo is public -->
[![Last Commit](https://img.shields.io/github/last-commit/thepriyanshbhatt/Shortly-URL-Shortner?style=for-the-badge&color=orange)](https://github.com/thepriyanshbhatt/Shortly-URL-Shortner)

</div>

---

## 🚀 Overview

**Shrynkly** is a lightning-fast, highly-optimized, and privacy-first URL shortener. Built with a modern edge-computing architecture, it takes long, unwieldy links and instantly transforms them into short, manageable URLs—without compromising your data or bombarding you with ads. 

Zero tracking. Zero cookies. 100% Free.

## 🛠️ Tech Stack

<div align="center">

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer&logoColor=blue)
<br>
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

</div>

## ✨ Features

- **⚡ Blazing Fast Edge Redirects:** Cloudflare Workers handle redirects at the edge for sub-millisecond latency globally.
- **🔒 Privacy First:** No marketing cookies, no hidden tracking, and no PII harvesting.
- **📱 Responsive & Animated UI:** Buttery-smooth transitions and bouncy spring physics powered by Framer Motion.
- **🛡️ Anti-Abuse Protection:** Invisible Cloudflare Turnstile human-verification and aggressive KV rate-limiting.
- **🔗 Link Dashboard:** Authenticated users can manage links, view click analytics, and easily copy/delete active URLs.
- **📱 Instant QR Codes:** Every shortened link automatically generates a crisp, high-resolution QR code.
- **🧹 Auto-Pruning:** Links are automatically deleted after 3 days (guests) or 30 days of inactivity (users) to keep the database hyper-optimized.

## 🌟 Current Version (v1.0.0)

Shrynkly is currently live in production! The v1.0.0 release includes:
- Seamless Vercel-to-Cloudflare proxy architecture
- Supabase Authentication (Google OAuth) integration
- Complete rebranding and high-contrast Bento-box UI implementation
- Robust legal documentation and global privacy compliance updates

## 📸 Screenshots

<!-- TODO: Replace the placeholder URLs below with actual screenshot links of your app -->
| Landing Page | User Dashboard |
|:---:|:---:|
| <img src="https://via.placeholder.com/600x400?text=Landing+Page+Screenshot" alt="Landing Page" width="400" /> | <img src="https://via.placeholder.com/600x400?text=Dashboard+Screenshot" alt="Dashboard" width="400" /> |

## ⚙️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites
- Node.js (v18+)
- npm or pnpm
- Supabase account (for database/auth)
- Cloudflare account (for Workers/KV/Turnstile)

### Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/thepriyanshbhatt/Shortly-URL-Shortner.git
   cd Shortly-URL-Shortner
   ```

2. **Install NPM packages (Frontend)**
   ```bash
   cd frontend
   npm install
   ```

3. **Install NPM packages (Backend / Cloudflare Worker)**
   ```bash
   cd ../backend
   npm install
   ```

4. **Set up environment variables**
   Duplicate `.env.example` to `.env` in both the `frontend` and `backend` directories and fill in your keys.

5. **Run the development server**
   ```bash
   # In the frontend directory
   npm run dev
   ```

## 🔑 Environment Variables

To run this project, you will need to add the following environment variables.

**Frontend (`frontend/.env`)**
| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | URL of your Cloudflare Worker backend |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous API key |

**Backend (`backend/.dev.vars`)**
| Variable | Description |
| :--- | :--- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Your Supabase Service Role key |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key |

## 📁 Project Structure

```text
Shortly-URL-Shortner/
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # React context (Auth)
│   │   ├── pages/            # Page-level components
│   │   ├── stores/           # Zustand global state
│   │   ├── utils/            # Helper functions
│   │   ├── App.jsx           # Main routing & layout
│   │   └── index.css         # Tailwind directives & global styles
│   └── package.json
└── backend/                  # Cloudflare Workers
    ├── src/
    │   └── index.js          # Main worker entry point
    ├── wrangler.toml         # Cloudflare config
    └── package.json
```

## 📡 API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/shorten` | Creates a new short URL. Accepts `url`, `alias` (optional), and `turnstileToken`. | No (Guest allowed) |
| `GET` | `/api/resolve/:shortCode` | Resolves a short code to the original URL and registers a click. | No |
| `GET` | `/api/links` | Fetches all links belonging to the authenticated user. | Yes |
| `DELETE`| `/api/links/:id` | Deletes a specific link. | Yes |

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🙏 Acknowledgements

- [Lucide Icons](https://lucide.dev/)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vercel](https://vercel.com)
- [Cloudflare](https://cloudflare.com)

## 📞 Contact

**Priyansh Bhatt** 
- GitHub: [@thepriyanshbhatt](https://github.com/thepriyanshbhatt)
- Twitter/X: [@itspriyanshdev](https://x.com/itspriyanshdev)
- Email: [priyanshbhatt.dev@gmail.com](mailto:priyanshbhatt.dev@gmail.com)

Project Link: [https://github.com/thepriyanshbhatt/Shortly-URL-Shortner](https://github.com/thepriyanshbhatt/Shortly-URL-Shortner)
