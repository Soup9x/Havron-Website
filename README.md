# Havron Technology website

Static site for [havrontechnology.com](https://havrontechnology.com), hosted on Cloudflare Pages.
Plain HTML and CSS: no build step, no framework, no JavaScript.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Home page: hero, services, why Havron, team, contact |
| `404.html` | Not-found page (Cloudflare Pages serves it automatically) |
| `assets/css/site.css` | All styles. Brand colors and fonts are CSS variables at the top |
| `assets/img/` | Logos (SVG), honeycomb pattern tile, social share image |
| `assets/fonts/` | Self-hosted Oxanium and Inter (SIL Open Font License) |
| `favicon.*`, `apple-touch-icon.png`, `android-chrome-*`, `site.webmanifest` | Browser and device icons |
| `_headers` | Security headers (HSTS, CSP, etc.) and caching for Cloudflare Pages |
| `robots.txt`, `sitemap.xml` | Search engine files |

## Deploy on Cloudflare Pages

1. Cloudflare dashboard > **Workers & Pages** > **Create application** > **Pages** > **Import an existing Git repository**.
2. Choose `Soup9x/Havron-Website`, production branch `main`.
3. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: `/`.
4. Deploy, then **Custom domains** > add `havrontechnology.com` and `www.havrontechnology.com`.

Every push to `main` redeploys the site. Other branches get preview URLs.

## Editing

- Text lives in `index.html`. Each section is marked with an `id` (`services`, `why`, `team`, `contact`).
- To add a page, create e.g. `services/index.html` (served at `/services/`) and add it to `sitemap.xml`.
- Brand values (colors, fonts) are at the top of `assets/css/site.css`. Full specs are in the Havron Brand Guide.

## Notes

- The Content-Security-Policy in `_headers` blocks all scripts (`script-src 'none'`).
  If you add Cloudflare Web Analytics, a form handler or other scripts, update `script-src` and `connect-src` to allow them.
- Preview locally: `python3 -m http.server 8080` in this folder, then open http://localhost:8080.
