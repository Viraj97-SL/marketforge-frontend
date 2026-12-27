# MarketForge Frontend

**Next.js 16 Dashboard for UK AI/ML Market Intelligence**

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)](https://tailwindcss.com)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-black)](https://vercel.com)
![Recharts](https://img.shields.io/badge/Recharts-3.11-green)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-pink)

> Live at **[www.marketforge.digital](https://www.marketforge.digital)**

![The Overview page: headline, live figures and a video of London at dawn](docs/screenshots/overview.jpg)

---

## What Is This?

The MarketForge frontend shows live figures about the UK AI/ML job market. It is a pure consumer of the [`marketforge-backend`](https://github.com/Viraj97-SL/marketforge-backend) REST API — no server-side data processing, no database access.

Every figure on screen comes from real job postings scraped twice weekly by 9 autonomous AI agents.

---

## Screenshots

Taken from the live site on 27 December 2026.

| Market: "One dot, one job advert" | Market: entry-level adverts |
|---|---|
| ![Dots stacked by salary, with the median at £75,000](docs/screenshots/market-pay.jpg) | ![Dots grouped by seniority, with 20 at entry level](docs/screenshots/market-first-jobs.jpg) |
| **Overview: city model video** | **Overview: feature buttons** |
| ![A city model with its streets lighting up](docs/screenshots/overview-map.jpg) | ![Feature buttons with photos](docs/screenshots/overview-features.jpg) |
| **Skills: which skills appear together** | **Salary: spread of stated pay** |
| ![Matrix of skills that appear in the same adverts](docs/screenshots/skills.jpg) | ![Salary histogram and the 26-week median](docs/screenshots/salary.jpg) |

<img src="docs/screenshots/phone.jpg" alt="The Overview page on a phone" width="260">

---

## Repositories

| Repo | Role | Deployed on |
|---|---|---|
| [`marketforge-ai`](https://github.com/Viraj97-SL/marketforge-ai) | Core package: 9 agents, LangGraph graphs, ML/NLP pipelines | Installed as git package |
| [`marketforge-backend`](https://github.com/Viraj97-SL/marketforge-backend) | FastAPI REST API + APScheduler worker | Railway |
| **`marketforge-frontend`** ← you are here | Next.js 16 dashboard | Vercel |

---

## Recent Updates

### 2026-12-27 — Overview as a scroll film, Market dot story

- Overview: the same sections and text, with a different scroll movement for each (`components/scroll-film/`, `app/scroll-film.css`). Photos and videos are listed in one file, `film-media-list.ts`. Videos load only when they come on screen, have no sound, and can be paused from the opening screen.
- Market: "One dot, one job advert" replaces the five-act story (`components/market-dots/`). Every sentence is written from live figures, and a step whose figures are missing is left out.
- With reduced motion set, both pages show their finished state.
- The opening screen fits laptop and phone windows.

### 2026-12-26 — Maintenance release

- Next.js 16 and React 19. Fonts are served from this site.
- New `/research` page: recent papers on topics that UK adverts name. The home page explains how to use the figures in Claude.
- Figures say what they mean: match scores are similarity, cities are shares of jobs with a city, and rising and cooling lists explain why they are empty until 18 January 2027.
- Search engines get one address, `https://www.marketforge.digital`.
- A content security policy is sent in report-only mode. CI checks types, lint, build, dependencies and secrets, and a release check calls the live site.

### 2026-09-02 — Graduate-reality scrollytelling narrative on `/market`

- Rebuilt the `/market` page's story section as a genuine 5-act editorial scrollytelling narrative (`market-story.tsx`): hiring pipeline pictogram, entry-level skill-shift slope chart, skill-floor heatmap, who-opens-the-door donut, pay-reality gap plot — each backed by real data (own dataset per act, not the same 4 numbers reskinned).
- Added a real time-series chart (`charts/market-trend.tsx`, dual-axis job count + salary) wired to the new `/api/v1/market/snapshot-history` endpoint; compacted the old skill-bar/salary-range breakdown into teaser cards that link out to `/skills` and `/salary` instead of duplicating them.
- Replaced the hand-drawn UK hiring-cities map (`illustrations/uk-map.tsx`) with one built from a real traced coastline (public-domain Wikimedia Commons data) and made it data-driven from live city counts instead of hardcoded.
- Fixed a CSS bug where `overflow-hidden` (added for rounded card corners) silently broke `position: sticky` scroll panels, freezing the story on its first scene; switched to `clip-path: inset(0 round 1rem)`, which clips without creating a scroll container — also fixed a related corner-bleed regression from the same root cause.
- Theme-glued the story section's dark editorial palette with the site's existing light theme so it reads as one continuous page rather than a visually separate embed.

---

## Pages

| Route | Title | What it shows |
|---|---|---|
| `/` | Home | Live figures (jobs, median salary, skills, visa sponsors), feature overview, tech stack marquee, contact form |
| `/market` | Market Overview | Weekly snapshot + real time-series chart, a dot story written from live figures, and a real data-driven UK hiring-cities map |
| `/skills` | Skills Intelligence | Full skill demand index, role-category breakdown, trending skills (rising / declining week-on-week) |
| `/salary` | Salary Benchmarks | Salary p25/p50/p75 by role category and experience level; London vs national comparison |
| `/jobs` | Live Jobs | Paginated job listings with filter by role, work model (remote/hybrid/on-site), and visa sponsorship |
| `/career` | AI Career Advisor | Two-tab tool: **Skills Analysis** (manual skills input → SBERT + Gemini gap analysis) and **CV Upload & ATS** (PDF/DOCX → deterministic ATS score + ML-ranked gap plan) |
| `/research` | Research | Recent arXiv papers on topics that UK adverts name, with a one-sentence AI summary |

---

## CV Analyser — Frontend Detail

The CV tab provides a complete upload → results flow with no page reload:

```
File dropzone (PDF / DOCX, max 5 MB, drag-and-drop)
    ↓
Target role selector  (AI Engineer · ML Engineer · Data Scientist · …)
    ↓
GDPR consent checkbox (required — 403 if unchecked)
    ↓
POST /api/v1/career/cv-analyse  (multipart/form-data, 90s AbortController timeout)
    ↓
Results panel:
  ├── ATS Score gauge (SVG arc, animated)
  ├── Grade badge  A+ / A / B / C / D
  ├── 5-dimension ATS breakdown radar (Recharts RadarChart)
  ├── Keyword match % + Market match %
  ├── PII scrubbed notice  (email, postcode, etc.)
  ├── Skills found (green pills)
  ├── Skills missing (red pills)
  ├── CV issues to fix (amber list)
  └── Gap plan timeline
        ├── 0–3 months  (quick-win certifications)
        ├── 3–12 months (portfolio projects)
        └── 12+ months  (deep specialisation)
```

Error states handled:
- `CONSENT_REQUIRED` — user must tick GDPR checkbox
- `FILE_REJECTED` — file failed security scan (magic bytes, JS detection)
- `RATE_LIMITED` — 3 analyses/hour per IP exceeded
- `TIMEOUT` — server warm-up (90s threshold); user prompted to retry
- `NETWORK_ERROR` — connection issue
- `SERVER_ERROR` — 5xx with retry prompt

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | 16.5 | App Router, SSR/SSG, metadata API, sitemap, robots |
| **TypeScript** | 5.9 | Full type safety across all components and API layer |
| **Tailwind CSS** | 3.4 | Utility-first styling with custom design tokens |
| **Recharts** | 3.11 | RadarChart (ATS breakdown), BarChart (skill demand), line charts |
| **Framer Motion** | 15 | Page transitions, staggered animations |
| **Lucide React** | 0.577 | Icon system |
| **react-fast-marquee** | 1.6.5 | Tech stack logo scroll on home page |
| **@vercel/analytics** | 2.0 | Page view + event tracking |
| **clsx + tailwind-merge** | — | Conditional class composition |

---

## Design System

A light theme with dark opening screens and photo bands. The tokens are in `tailwind.config.ts`; `globals.css` repeats the ones that plain CSS needs:

```css
bg:     #F7F7FC    /* page background */
s1:     #FFFFFF    /* card surface */
s2:     #F0F0F8    /* secondary surface */
b1:     #E4E4F0    /* border */
t1:     #16162B    /* primary text */
t2:     #4B5167    /* secondary text */
t3:     #8E93AB    /* muted text */
accent: #4F46E5    /* indigo: primary action */
hero:   #141329    /* dark opening screens */
ok / warn / err: #059669 / #D97706 / #DC2626
```

Fonts, served from this site: Newsreader for large headings, Inter for text, Schibsted Grotesk for the dot story.

Movement:
- `components/scroll-film/` and `app/scroll-film.css`: the Overview page. Scripts write progress variables, CSS does the rest.
- `components/market-dots/`: the dot story, drawn on a canvas.
- With reduced motion set, both show their finished state and no video plays.

---

## API Integration

All data fetching lives in `src/lib/api.ts`. The module exports a single `api` object:

```typescript
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = {
  health:       () => get<HealthData>("/api/v1/health"),
  snapshot:     (week?) => get<SnapshotData>("/api/v1/market/snapshot"),
  skills:       (role?) => get<SkillsData>("/api/v1/market/skills"),
  salary:       (role?, level?, location?) => get<SalaryData>("/api/v1/market/salary"),
  trending:     (days?) => get<TrendingData>("/api/v1/market/trending"),
  jobs:         (opts?) => get<JobsResponse>("/api/v1/jobs"),
  analyseCareer: async (profile) => ...,  // POST, 5 a minute and 20 a day
  analyseCV:    async (file, role, consent) => ...,  // POST multipart, 3/hour, 90s timeout
};
```

Requests use `cache: "no-store"`, so a page never shows figures left over from an earlier release. The backend has its own Redis cache.

---

## SEO & Metadata

Pages use Next.js App Router's `Metadata` API with full Open Graph and Twitter card support:

- `metadataBase`: `https://www.marketforge.digital`, set in `src/lib/seo.ts`
- Dynamic `sitemap.ts` listing all routes with priorities and change frequencies
- `robots.ts` — allows all crawlers
- Keywords targeting: "AI jobs UK", "ML salary benchmark", "data science hiring", "visa sponsorship UK tech", etc.
- `locale: en_GB` on OG metadata

---

## Security Headers

Configured in `vercel.json` for all routes:

```json
"X-Content-Type-Options": "nosniff"
"X-Frame-Options": "DENY"
"X-XSS-Protection": "1; mode=block"
"Referrer-Policy": "strict-origin-when-cross-origin"
"Permissions-Policy": "camera=(), microphone=(), geolocation=()"
"Content-Security-Policy-Report-Only": "default-src 'self'; …"
```

---

## Project Structure

```
marketforge-frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Home — hero, live metrics, feature overview, contact
│   │   ├── layout.tsx         # Root layout — Nav, Footer, Analytics, global metadata
│   │   ├── globals.css        # Design tokens, animations, base styles
│   │   ├── scroll-film.css    # Overview page movement
│   │   ├── market/            # Market overview — snapshot, skill demand, salary
│   │   ├── skills/            # Skills intelligence — demand index, trending
│   │   ├── salary/            # Salary benchmarks — role × level × location
│   │   ├── jobs/              # Live job listings — paginated, filterable
│   │   ├── career/            # CV analyser + skills gap advisor (two-tab)
│   │   ├── research/          # Recent papers on topics that adverts name
│   │   ├── sitemap.ts         # Dynamic XML sitemap
│   │   └── robots.ts          # robots.txt
│   ├── components/
│   │   ├── layout/
│   │   │   ├── nav.tsx        # Top navigation bar
│   │   │   └── footer.tsx     # Footer
│   │   ├── home/
│   │   │   ├── logo-marquee.tsx   # Scrolling tech stack logos
│   │   │   └── contact-form.tsx   # Contact / feedback form
│   │   ├── charts/            # Recharts wrappers (bar, radar, line)
│   │   ├── cards/             # Reusable data cards
│   │   ├── illustrations/     # UK map, skill matrix, pipeline
│   │   ├── market-dots/       # Market page: the dot story
│   │   ├── scroll-film/       # Overview page: photo and video bands
│   │   └── ui/                # Shared pieces (bands, tables, badges)
│   └── lib/
│       ├── api.ts             # API client — all endpoints + TypeScript interfaces
│       └── utils.ts           # Number formatters (fmtK, pct, fmt)
├── public/
│   ├── images/                # Photos (Overview: images/film)
│   └── videos/                # Overview background videos
├── docs/screenshots/          # Pictures in this README
├── vercel.json                # Build config + security headers
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Local Development

### Prerequisites

- Node.js 22
- npm or pnpm
- `marketforge-backend` running locally at `http://localhost:8000` (or set `NEXT_PUBLIC_API_URL`)

### Install and run

```bash
git clone https://github.com/Viraj97-SL/marketforge-frontend.git
cd marketforge-frontend
npm install
npm run dev
# → http://localhost:3000
```

### Environment variables

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
# In production (Vercel), set to: https://your-railway-backend.up.railway.app
```

### Build and check

```bash
npm run build    # production build + type check
npm run lint     # ESLint
```

---

## Vercel Deployment

The frontend deploys automatically to Vercel on every push to `master`. No manual steps required after initial setup.

**Required Vercel environment variable:**

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://your-railway-service.up.railway.app` |

The `vercel.json` sets the build command, output directory, and security response headers.

---

## Performance Notes

- API requests are not cached here (`no-store`); the backend's Redis cache keeps them quick
- The CV analyser uses a client-side `AbortController` with a 90-second timeout to handle Railway cold-start latency gracefully
- The Overview page fetches its figures at server render time — no loading spinners on first paint for the key metrics
- Background videos load only when they come on screen (about 4 MB in total)

---

## Author

**Viraj Bulugahapitiya** · AI Engineer · MSc Data Science, University of Hertfordshire (2026)

[marketforge.digital](https://marketforge.digital) · [GitHub](https://github.com/Viraj97-SL)
