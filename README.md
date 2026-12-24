# Prestige Seascapes (Goa) landing page

A static landing page in HTML, CSS and vanilla JavaScript for Prestige Seascapes, Goa by Prestige Group, marketed by an authorised channel partner (unbranded). It has no framework.

**Before every commit, run `npm run build`.** It stamps each CSS/JS link in `index.html` and `privacy-policy.html` with a content hash (`style.css?v=…`), so visitors never get an old cached stylesheet with new HTML, and it copies the site into `dist/` for AWS Amplify. GitHub Pages serves the repo root, so the stamped HTML has to be committed.

## Design system
Quiet-luxury direction: Spanish Mediterranean architecture, tropical Goa and contemporary hospitality. All tokens are at the top of `css/style.css`.

| Token | Value | Use |
|---|---|---|
| Warm Ivory | `#F8F5F0` | Primary background, menu, enquiry form |
| Soft White | `#FFFFFF` | Alternate sections |
| Champagne Gold | `#A39470` | Rules and display accents |
| Muted Taupe | `#96866D` | Decorative secondary |
| Deep Olive | `#465247` | The one dark section (resort), WhatsApp button |
| Terracotta | `#C96B55` | Small accents: button rules, underlines, markers, focus ring |
| Espresso | `#302D28` | Body text, primary buttons |
| Light Sand | `#E9E1D6` | Borders, footer |

For text, champagne and taupe are deepened slightly (`--gold-ink #857654`, `--gold-label #7A6C4C`, `--taupe-ink #6F6352`): the original values are too faint to read as text on ivory (WCAG contrast).

Type: **Cormorant Garamond** (light) for headlines, **Manrope** for body text, labels and buttons, with uppercase spaced labels. Prices and figures use lining numerals.

Signature motif: the **arch**. A few portrait images (architecture, residences, menu, enquiry form) are cropped round-topped with `.arch`. Everything else stays rectangular.

Motion (`css/animations.css` + `js/motion.js`, no libraries): the hero shows a muted looping video in an arched frame beside the headline, kept near its native 702×396 size so it stays sharp (`assets/videos/`; it always autoplays muted, starts on the first touch or scroll if a browser blocks autoplay, pauses when off screen, and has a pause button), settles in on load, section text and images reveal gently on scroll, and three full-bleed images have a slow parallax. All of it is switched off under `prefers-reduced-motion`, and without JavaScript everything is simply visible.

## Structure

```
index.html              The page (sections + enquiry modal + lightbox)
privacy-policy.html     Draft privacy notice linked from the form and footer
css/style.css           Base styles and design tokens
css/animations.css      Hero entrance, scroll reveals, menu / form / viewer transitions
css/responsive.css      Breakpoints (1180 / 1024 / 768 / 560 px)
js/config.js            ALL business data: phone, WhatsApp, lead endpoint, RERA, brochure
js/main.js              Header, mobile nav, contact links, RERA, FAQ accordion
js/forms.js             Reusable enquiry modal, validation, UTM capture, lead submission
js/gallery.js           Gallery filters, slider and lightbox (keyboard + swipe)
js/motion.js            Scroll reveals and parallax (respects reduced motion)
assets/images/          Organised by subject; see IMAGE-MANIFEST.md
IMAGE-MANIFEST.md       Every image: folder, size, web versions, where it is used
assets/icons/           Favicon
robots.txt, sitemap.xml
```

External dependency: Google Fonts (Cormorant Garamond, Manrope). If it fails, the page falls back to system fonts.

## Before going live

### 1. Connect the lead form (required)
No existing CRM or email integration was found in the supplied files, so the form is **switched off** until `lead.endpoint` is set in `js/config.js`. Until then, a submit shows an honest "not sent" screen with WhatsApp and call options. It never shows a false "Thank you".

- Set `lead.endpoint` to the **same receiver your main site already uses** (the one that feeds Sell.Do, email and Privyr), so routing doesn't change.
- If that backend expects different field names, map them in `lead.fieldMap`, e.g. `{ "name": "full_name", "phone": "mobile" }`.
- Put non-secret constants such as a Sell.Do campaign ID in `lead.extraFields`. **Never put API keys in config.js: it is public.** Keys stay on the server.
- `lead.format` is `"json"` or `"form"` (URL-encoded).
- If the endpoint is on another domain, it must allow CORS from this page's domain.

Payload sent (before `fieldMap`): `name, phone, email (always empty; the short form has no email field, kept so the receiver's schema doesn't change), property_category, cta_source, cta_title, campaign, project, page_url, referrer, submitted_at, utm_source, utm_medium, utm_campaign, utm_content, utm_term`, plus any `lead.extraFields`. Every form on the page posts to this one endpoint; `cta_title` and `cta_source` say which button it came from.

The browser only counts a submission as successful when the server returns HTTP 2xx and does not reply with `{"success": false}` or `{"status": "error"}`.

What the browser already does:
- Required-field and format validation (name, 10–20 digit mobile)
- A honeypot field and a 2.5-second minimum fill time
- Blocks double-clicks, and skips resending the same phone + category within 2 minutes

**Server side (please confirm the existing backend does this):** re-validate every field, rate-limit by IP and phone, and optionally add reCAPTCHA or Turnstile.

### 2. Replace placeholder imagery
Images are representative, not photographs of the project. The gallery note and the footer disclaimer say so. When developer-approved renders arrive, export WebP versions at 800 and 1600 px wide and update `index.html`, keeping the `width`/`height` attributes so the layout doesn't shift. `IMAGE-MANIFEST.md` lists which image sits in which section. Label renders as "Artist's impression".

Regenerate `assets/images/brand/og-share.png` (1200×630) from the new hero; the current one shows the older illustrated design.

**Prestige Group logo:** `assets/images/brand/prestige-group-logo.png` is shown in the header and the legacy section. It is low resolution: replace it with an official SVG or high-resolution file if you have Prestige's approval to use it.

### 3. Verify content (do not publish unverified)
| Item | Where | Status |
|---|---|---|
| Exact project / phase name | config.js, title, copy | Using "Prestige Seascapes" (header shows "Seascapes" + "by Prestige Group"); "Prestige Goa" kept as alternateName in JSON-LD. Confirm against the brochure |
| Prices, sizes, configurations | Residences, FAQ | Campaign figures as supplied; confirm against the current price sheet |
| Which categories are available now vs. upcoming | Prices section | Add a note per card once confirmed |
| RERA number | `project.rera` in config.js | Empty. The footer and FAQ fill in automatically once set |
| DLC landscape credit | Highlights | Marked "subject to developer confirmation" |
| 100+ acres, 1.25M sq. ft. retail | Intro, Lifestyle | Labelled planned or proposed |
| Prestige stats (40+ yrs, 300+ projects, 200M+ sq. ft.) | Developer section | Supplied figures, flagged on the page; confirm against the latest corporate material |
| Exact project map pin and distances | Location | Map shows the Sancoale locality; no distances listed |
| WhatsApp on +91 8010 100 200 | `whatsapp.enabled` | Confirm the number is on WhatsApp Business |
| Privacy policy | privacy-policy.html | Draft; legal review needed, or link to the existing policy |
| Prestige logo | Header, legacy section | In use (restored from the last commit); confirm approval and swap in a high-resolution official file |
| Hero video | Hero | `assets/videos/prestige-goa-hero.mp4` is third-party footage (modern coastal homes, not Prestige Seascapes), only 702×396, trimmed before the original's "Nicolas Group" end logo. Confirm usage rights and replace with a 1920×1080 developer film when available |
| Hero location line | Hero | Reads "Central Goa" as briefed, while the rest of the page says Sancoale, South Goa (Mormugao taluka); confirm the wording |

### 4. Domain
The canonical URL, OG URLs, robots.txt and sitemap.xml point to the GitHub Pages address `https://tools4tv-tech.github.io/prestigegoa/`. If you move the site to your own domain, search for that string and replace it.

## Deploy
Upload the folder as-is to any static host (your own server, Netlify, Vercel or S3 + CloudFront). No build is needed.
- Netlify / Vercel: drag the folder in, or point the project at it with no build command.
- Subfolder on your domain: copy into `/prestige-goa/`. All paths are relative.
- Turn on gzip or brotli and long cache headers for `/assets`, `/css` and `/js`.

## Analytics
On a successful lead, `dataLayer.push({ event: 'lead_submit', cta_source, property_category })` fires. Wire it to GA4 or Meta through Google Tag Manager.

## Every CTA opens one modal
There is a single short enquiry form (name and mobile number, no image). Every CTA opens it; only the title changes.
Add `data-enquire data-title="…" data-interest="Villa Plots|Luxury Villas|Premium Apartments|General Enquiry" data-source="…"` to any button.

## Branding
The page carries no channel-partner identity: no business name, logo, email, website or address. `brand.name`, `brand.website`, `brand.email` and `brand.address` in `js/config.js` are empty. The phone and WhatsApp number (+91 8010 100 200) are still set in `js/config.js` and hard-coded in `index.html` and `privacy-policy.html`; change all three if the number should change too.

## Images
See `IMAGE-MANIFEST.md`. Only images the page uses are kept, as responsive WebP files. Galleria photos showing real third-party shop brands were removed so the page never implies those brands are tenants.
