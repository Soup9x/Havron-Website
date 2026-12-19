# Havron Technology website

Static site for [havrontechnology.com](https://havrontechnology.com), hosted on Cloudflare Workers (static assets).
Plain HTML and CSS: no build step, no framework. The only browser JavaScript is the small self-hosted pricing calculator (`public/assets/js/pricing.js`) and contact form helper (`public/assets/js/contact.js`). A small Worker (`src/worker.js`) handles the contact form.

## Structure

| Path | What it is |
|---|---|
| `wrangler.jsonc` | Cloudflare config: serves `public/` as static assets, uses `404.html` for missing pages, runs the Worker for `/api/*` |
| `src/worker.js` | Contact form handler: `POST /api/contact` emails the message to `CONTACT_TO` |
| `public/contact/thanks/`, `public/contact/error/` | Pages shown after the form is sent, or if sending fails (with an email fallback) |
| `public/index.html` | Home page: hero, services strip, why Havron teaser, pricing and contact calls to action |
| `public/services/index.html` | Services overview |
| `public/services/<service>/index.html` | One page per service (managed-it, cybersecurity, backup-recovery, networks-firewalls, servers-infrastructure, microsoft-365-cloud) |
| `public/pricing/index.html` | Plans and the pricing calculator |
| `public/industries/index.html` | Industries we serve. Each tile has an `id` that the About page links to, and a marked spot for a photo |
| `public/about/index.html`, `public/faq/index.html`, `public/contact/index.html` | About, FAQ and contact pages. |
| `public/privacy/index.html` | Privacy policy (linked from the footer and under the contact form) |
| `public/404.html` | Not-found page |
| `public/assets/css/site.css` | All styles. Brand colors and fonts are CSS variables at the top |
| `public/assets/img/` | Logos (SVG), honeycomb pattern tile, social share image |
| `public/assets/fonts/` | Self-hosted Oxanium and Inter (SIL Open Font License) |
| `public/favicon.*`, `apple-touch-icon.png`, `android-chrome-*`, `site.webmanifest` | Browser and device icons |
| `public/_headers` | Security headers (HSTS, CSP, etc.) and caching |
| `public/robots.txt`, `public/sitemap.xml` | Search engine files |

Only `public/` is published as files. This README, `wrangler.jsonc` and `src/` are not.

## Deploy on Cloudflare (Workers)

1. Cloudflare dashboard > **Workers & Pages** > **Create application** > **Import a repository** > `Soup9x/Havron-Website`.
2. Project name: **`havron-website`** (must match `name` in `wrangler.jsonc`).
3. Build command: *(leave empty)*. Deploy command: `npx wrangler deploy` (the default).
4. Deploy, then **Settings > Domains & Routes > Add > Custom domain**: `havrontechnology.com` and `www.havrontechnology.com`.

Every push to `main` redeploys the site.

## Editing

- Each page is its own `index.html` under `public/`. The header, footer and `<head>` are copied into every page (there is no build step), so a change to the menu or footer must be made in every page.
- Per-computer prices live only in `public/pricing/index.html` (`data-rate` / `data-addon`).
- Firewall and server plan prices are in two places each: the plan cards on `public/services/networks-firewalls/index.html` and `public/services/servers-infrastructure/index.html`, and the "Firewalls and servers" box on `public/pricing/index.html`. The FAQ also quotes the starting prices (in the page and in its JSON-LD).
- The support email is in the footer of every page (`footer-contact`) and on the contact page. No phone number is listed yet; add it in the same two places.
- The privacy policy's effective date is near the top of `public/privacy/index.html`. Update it whenever the policy text changes.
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

## Contact form

The form on `/contact/` posts to `/api/contact`, handled by `src/worker.js`. It emails the message to `CONTACT_TO` (in `wrangler.jsonc`, not shown on the site) from `CONTACT_FROM`, with the visitor's address as Reply-To, using the Cloudflare Email Service `send_email` binding. Spam protection: hidden honeypot field, same-origin check, server-side validation, a link limit and a 5-per-minute per-IP rate limit.

One-time setup in Cloudflare (until it's done, the form shows the error page with an "Email us instead" button):
1. **Compute > Email Service > Email Sending > Onboard Domain**, pick `havrontechnology.com`. This adds records on `cf-bounce.havrontechnology.com` only; it does not touch the root MX records (Microsoft 365). It adds a `_dmarc` record with `p=reject` only if none exists.
2. If Cloudflare says the plan only sends to verified addresses, add `support@havrontechnology.com` as a verified destination address and click the link in the verification email.
3. Send a test message from the live form.

Preview locally with `npx wrangler dev`: sent emails are written to files under `.wrangler/tmp/email/` instead of being delivered.
