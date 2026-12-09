# Havron Technology website

Static site for [havrontechnology.com](https://havrontechnology.com), hosted on Cloudflare Workers (static assets).
Plain HTML and CSS: no build step, no framework. The only JavaScript is the small self-hosted pricing calculator (`public/assets/js/pricing.js`).

## Structure

| Path | What it is |
|---|---|
| `wrangler.jsonc` | Cloudflare config: serves `public/` as static assets, uses `404.html` for missing pages |
| `public/index.html` | Home page: hero, services strip, why Havron teaser, pricing and contact calls to action |
| `public/services/index.html` | Services overview |
| `public/services/<service>/index.html` | One page per service (managed-it, cybersecurity, backup-recovery, networks-firewalls, servers-infrastructure, microsoft-365-cloud) |
| `public/pricing/index.html` | Plans and the pricing calculator |
| `public/about/index.html`, `public/faq/index.html`, `public/contact/index.html` | About, FAQ and contact pages. The "Technology we work with" strip is on the home and About pages |
| `public/404.html` | Not-found page |
| `public/assets/css/site.css` | All styles. Brand colors and fonts are CSS variables at the top |
| `public/assets/img/` | Logos (SVG), honeycomb pattern tile, social share image |
| `public/assets/fonts/` | Self-hosted Oxanium and Inter (SIL Open Font License) |
| `public/favicon.*`, `apple-touch-icon.png`, `android-chrome-*`, `site.webmanifest` | Browser and device icons |
| `public/_headers` | Security headers (HSTS, CSP, etc.) and caching |
| `public/robots.txt`, `public/sitemap.xml` | Search engine files |

Only `public/` is published. This README and `wrangler.jsonc` are not.

## Deploy on Cloudflare (Workers)

1. Cloudflare dashboard > **Workers & Pages** > **Create application** > **Import a repository** > `Soup9x/Havron-Website`.
2. Project name: **`havron-website`** (must match `name` in `wrangler.jsonc`).
3. Build command: *(leave empty)*. Deploy command: `npx wrangler deploy` (the default).
4. Deploy, then **Settings > Domains & Routes > Add > Custom domain**: `havrontechnology.com` and `www.havrontechnology.com`.

Every push to `main` redeploys the site.

## Editing

- Each page is its own `index.html` under `public/`. The header, footer and `<head>` are copied into every page (there is no build step), so a change to the menu or footer must be made in every page.
- Prices live only in `public/pricing/index.html` (`data-rate` / `data-addon`).
- Bump the `?v=` on `site.css` in every page when the CSS changes.
- To add a page, create e.g. `public/services/index.html` (served at `/services/`) and add it to `sitemap.xml`.
- Brand values (colors, fonts) are at the top of `public/assets/css/site.css`. Full specs are in the Havron Brand Guide.

## Notes

- The Content-Security-Policy in `public/_headers` only allows scripts from the site itself (`script-src 'self'`) plus Cloudflare Web Analytics (`https://static.cloudflareinsights.com` for the beacon script, `https://cloudflareinsights.com` in `connect-src` for its reports). No inline or other third-party scripts.
  Cloudflare injects the analytics snippet automatically, so it is not in the HTML. If you add a form handler or other scripts, update `script-src` and `connect-src` to allow them.
- **Changing prices:** in `public/pricing/index.html`, each plan's rate is the number inside `<span data-rate>` and the backup add-on is inside `<span data-addon>`. The calculator reads them from the page, so nothing else needs editing (also update the backup price in the fine print below the plans).
- Preview locally: `npx wrangler dev`, or `python3 -m http.server 8080` inside `public/`, then open http://localhost:8080.

## Cache busting
CSS and JS are cached by browsers for a day. When you change `site.css` or `pricing.js`, bump the `?v=` date on their `<link>`/`<script>` tags in every page (and the CSS link in `404.html`) so visitors get the new file right away.
