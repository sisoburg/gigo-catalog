# Gigo — jewelry catalog

The GIGO jewelry catalog at https://gigojewelry.com — public and indexed by search engines. React + Vite + TypeScript on the frontend,
Supabase for the database/storage/auth, deployed to GitHub Pages. Hebrew +
English, RTL-aware.

## Status

Built and working end to end against the real Supabase project: home page,
carousel, piece detail pages, and the admin interface all load/write real
data. **Not yet done:**
- This repo hasn't been pushed to GitHub yet, so the deploy workflow hasn't
  actually run. See **Deploying** below.
- The admin interface (`/admin`) is built and type-checked but hasn't been
  exercised against a real login — I don't have (and shouldn't have) your
  admin password, so that needs a pass from you.

## Local development

```
npm install
cp .env.example .env.local   # already has the real values — see "Where the keys live"
npm run dev
```

Opens at `http://localhost:5173/gigo-catalog/`.

## Design

- **Three papers** (`src/styles/tokens.css`): sage (shop, piece pages), royal
  blue (home bar, custom, footer), blush (about, home categories).
  `src/lib/field.ts` maps routes to papers; a section can switch with
  `data-field="blue|sage|blush"`, and `.sheet` gives it a slanted top edge.
- **Photos** have hand-cut edges (`--cut-a`, `--cut-b`), not outlines. Links end
  in a line and a ball (`Arrow`), after the tip of the g.
- **Type:** Jost; its Hebrew letters come from Fredoka (light). Sentence case.
- **Photos on the site:** piece covers and the home hero come from `/admin`.
  `src/lib/artDirection.ts` only holds hover photos and the home category
  photos.

## Logging into admin

Go to `/admin` (redirects to `/admin/login` if you're not signed in).

- **Email:** `sisoburg@gmail.com`
- **Password:** whatever you set when you created the user in the Supabase
  dashboard (Authentication → Users). I never saw or stored it.

Forgot it? In the same dashboard page, click the user and set a new password
directly — no email flow needed since public sign-up/password-reset email is
off.

From `/admin` you can add/edit/delete pieces, drag-reorder them, toggle
draft/live, upload and crop photos (auto-resized to three sizes), upload
short videos, set each piece's cover image, and set the homepage hero.
Changes are live on the public site immediately — no redeploy.

## Deploying

Repo: https://github.com/sisoburg/gigo-catalog — `BASE_PATH` (`src/basePath.ts`)
and `public/404.html` are set to `/gigo-catalog/` to match it.

1. Push this repo to it (already on a `main` branch, matching the workflow):
   ```
   git remote add origin https://github.com/sisoburg/gigo-catalog.git
   git push -u origin main
   ```
2. In the repo's Settings → Pages, set **Source** to "GitHub Actions."
3. Push (or re-run the workflow from the Actions tab) — it builds and
   deploys automatically on every push to `main`.
4. The site will be live at `https://sisoburg.github.io/gigo-catalog/`.

Note: on a free GitHub account, Pages only serves from **public** repos
(private-repo Pages needs Pro/Team/Enterprise) — the deployed site itself is
still unlisted and `noindex`'d either way, so this only affects whether the
*source code* is publicly visible, not whether strangers can stumble onto
the catalog. If you'd rather rename the repo or make it private with a paid
plan, update `BASE_PATH` and `public/404.html` to match first.

A second workflow (`keep-alive.yml`) pings Supabase every 3 days so the free
project doesn't pause from inactivity (Supabase pauses Free-tier projects
after 7 days with no API activity) — it starts working as soon as the repo
exists on GitHub, no setup needed.

## Search engines (SEO)

- `index.html` holds the site-wide title, description, canonical URL and
  Organization/Brand structured data (brand names, Instagram link), plus a
  plain-HTML fallback inside `#root` for crawlers that don't run JavaScript.
- `scripts/prerender.mjs` runs after `vite build`: it reads published pieces
  from Supabase and writes `dist/piece/<slug>/index.html` (own title,
  description, Product + price structured data, readable text) and
  `dist/sitemap.xml`. Piece URLs end in `/` so GitHub Pages serves those
  files with a 200 instead of the `404.html` redirect.
- `public/robots.txt` allows everything except `/admin` and points to the sitemap.
- The deploy workflow also runs daily, so pieces added or renamed in `/admin`
  reach the sitemap and piece pages within a day (or run it from the Actions tab).
- Google Search Console: property `gigojewelry.com` (domain), sitemap
  `https://gigojewelry.com/sitemap.xml`.

## Where the keys live

- **Supabase URL + anon/publishable key** — in `.env.local` (gitignored) for
  local dev, and in `.env.example` (committed) for the same values, since
  they're meant to be public: Row Level Security enforces what the anon key
  can actually read or write, not the key's secrecy. The deploy workflow
  copies `.env.example` to `.env.local` before building — no GitHub Secrets
  needed.
- **Supabase service role key** — never used anywhere in this repo. The
  one-time import script (`scripts/import-to-supabase.ts`) authenticates as
  the admin account instead.
- **Admin password** — only in your head / password manager, set via the
  Supabase dashboard. Not stored anywhere in this repo or in Supabase
  Auth settings I have access to.
- **Supabase project:** `gigo-catalog` (`mjmdevbdqhfwmdfebwfv`), org "Noam",
  region `eu-central-1`. Dashboard: https://supabase.com/dashboard/project/mjmdevbdqhfwmdfebwfv

## Project structure

```
src/
  pages/             Home, Shop, PieceDetail, Custom, About (public site)
  components/        PieceGrid, RevealFrame, Gallery, SiteHeader, etc.
  data/              CatalogContext (live data fetch), types, DB row mapping
  admin/             /admin — login, piece CRUD, media upload/crop, hero
  lib/               Supabase client, generated DB types, auth session hook
  i18n/              Hebrew/English strings + language context
scripts/
  import-to-supabase.ts   One-time import (already run); see its header comment
.github/workflows/
  deploy.yml          Build + deploy to Pages on push to main
  keep-alive.yml       Pings Supabase every 3 days
```

## Known limitations / possible follow-ups

- Photo crop is a single fixed 4:5 ratio sitewide (matches the brief); no
  separate focal-point UI beyond the crop itself (the DB has focal_x/focal_y
  columns, currently always centered — only worth building if a future
  layout needs the *same* photo cropped differently in different spots).
- Videos aren't transcoded/compressed client-side (no reliable in-browser
  encoder) — the admin just warns if a clip is long or heavy; trim before
  uploading for best results.
- HEIC photos (iPhone's default format) are automatically converted to JPEG
  client-side before cropping and WebP compression, so they can be uploaded
  from any browser or OS without changing phone camera settings.
- Main JS bundle is ~170KB gzipped (React + GSAP + Lenis + Supabase client).
  Reasonable for the amount of motion on the site, but could be trimmed
  further with route-level code-splitting if it ever matters.
