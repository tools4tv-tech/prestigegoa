# Prestige Goa landing page

A static landing page in HTML, CSS and vanilla JavaScript for Prestige Goa by Prestige Group, marketed by an authorised channel partner (unbranded). It has no build step and no framework.

## Design system
| Token | Value | Use |
|---|---|---|
| Ink | `#1d2327` | Headings, footer background |
| Text / Muted | `#3b4349` / `#646d74` | Body text, notes |
| Sea blue | `#1f5f8b` | Buttons, prices, links, contact band |
| WhatsApp green | `#128c7e` | WhatsApp buttons |
| Grey / Line | `#f3f5f6` / `#dde2e5` | Alternate section background, borders |

Type: Source Sans 3 for everything, in sentence case. All tokens are at the top of `css/style.css`. No scroll animations.

## Structure

```
index.html              The page (sections + enquiry modal + lightbox)
privacy-policy.html     Draft privacy notice linked from the form and footer
css/style.css           Base styles and design tokens
css/animations.css      Small transitions for the form and image viewer only
css/responsive.css      Breakpoints (960 / 640 px)
js/config.js            ALL business data: phone, WhatsApp, lead endpoint, RERA, brochure
js/main.js              Header, mobile nav, contact links, RERA, FAQ accordion
js/forms.js             Reusable enquiry modal, validation, UTM capture, lead submission
js/gallery.js           Gallery filters and lightbox (keyboard + swipe)
assets/images/          photos/ (used), old .svg drawings (unused), og-share.png
assets/icons/           Favicon
robots.txt, sitemap.xml
```

External dependency: Google Fonts (Source Sans 3). If it fails, the page falls back to system fonts.

## Before going live

### 1. Connect the lead form (required)
No existing CRM or email integration was found in the supplied files, so the form is **switched off** until `lead.endpoint` is set in `js/config.js`. Until then, a submit shows an honest "not sent" screen with WhatsApp and call options. It never shows a false "Thank you".

- Set `lead.endpoint` to the **same receiver your main site already uses** (the one that feeds Sell.Do, email and Privyr), so routing doesn't change.
- If that backend expects different field names, map them in `lead.fieldMap`, e.g. `{ "name": "full_name", "phone": "mobile" }`.
- Put non-secret constants such as a Sell.Do campaign ID in `lead.extraFields`. **Never put API keys in config.js: it is public.** Keys stay on the server.
- `lead.format` is `"json"` or `"form"` (URL-encoded).
- If the endpoint is on another domain, it must allow CORS from this page's domain.

Payload sent (before `fieldMap`): `name, phone (+91…), email, property_category, budget, purpose, preferred_time, cta_source, cta_title, campaign, project, page_url, referrer, consent, submitted_at, utm_source, utm_medium, utm_campaign, utm_content, utm_term`.

The browser only counts a submission as successful when the server returns HTTP 2xx and does not reply with `{"success": false}` or `{"status": "error"}`.

What the browser already does:
- Required-field and format validation (10-digit Indian mobile, email)
- Consent checkbox
- A honeypot field and a 2.5-second minimum fill time
- Blocks double-clicks, and skips resending the same phone + category within 2 minutes

**Server side (please confirm the existing backend does this):** re-validate every field, rate-limit by IP and phone, and optionally add reCAPTCHA or Turnstile.

### 2. Replace placeholder imagery
Images carry no on-image labels; one note above the gallery and the footer disclaimer say they are illustrative. The old drawings in assets/images/*.svg are no longer used. Swap in developer-approved photography, keep the same filenames (or update `src` in index.html), export as WebP or AVIF, and keep the `width`/`height` attributes so the layout doesn't shift. Remove a label only when the image is replaced by a real project photograph. Keep the label on renders and call them "Artist's impression".

The header shows "Prestige Goa" as plain text; add your own logo there if you want one. Regenerate `og-share.png` (1200×630).

**Prestige Group logo:** a commented slot sits next to the site name in the header of `index.html`. Add the official file there only with Prestige's written approval. Never redraw it.

### 3. Verify content (do not publish unverified)
| Item | Where | Status |
|---|---|---|
| Exact project / phase name | config.js, title, copy | Using "Prestige Goa"; confirm against the brochure |
| Prices, sizes, configurations | Residences, FAQ | Campaign figures as supplied; confirm against the current price sheet |
| Which categories are available now vs. upcoming | Prices section | Add a note per card once confirmed |
| RERA number | `project.rera` in config.js | Empty. The footer and FAQ fill in automatically once set |
| DLC landscape credit | Highlights | Marked "subject to developer confirmation" |
| 100+ acres, 1.25M sq. ft. retail | Intro, Lifestyle | Labelled planned or proposed |
| Prestige stats (40+ yrs, 300+ projects, 200M+ sq. ft.) | Developer section | Supplied figures, flagged on the page; confirm against the latest corporate material |
| Exact project map pin and distances | Location | Map shows the Sancoale locality; no distances listed |
| WhatsApp on +91 8010 100 200 | `whatsapp.enabled` | Confirm the number is on WhatsApp Business |
| Privacy policy | privacy-policy.html | Draft; legal review needed, or link to the existing policy |
| Prestige logo | — | Not used. Add only official, approved Prestige assets if permitted |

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
Add `data-enquire data-title="…" data-interest="Villa Plots|Luxury Villas|Premium Apartments|General Enquiry" data-source="…"` to any button.

## Branding
The page carries no channel-partner identity: no business name, logo, email, website or address. `brand.name`, `brand.website`, `brand.email` and `brand.address` in `js/config.js` are empty. The phone and WhatsApp number (+91 8010 100 200) are still set in `js/config.js` and hard-coded in `index.html` and `privacy-policy.html`; change all three if the number should change too.

## Photos (assets/images/photos/)
Each photo has a WebP version with a JPG fallback, served through `<picture>`.

| File | Used in | Label on page |
|---|---|---|
| aerial-coast-1400w / -768w | Hero, gallery | None |
| resort-aerial (JPG only) | Highlights | None |
| aerial-coast-wide-768w | Gallery | None |
| paved-walkways | Amenities: Walkways, gallery | None |
| swimming-pool | Amenities: Resort and pool, gallery | None |
| high-street-shopping | Amenities: Galleria, gallery | None |
| pocket-gardens | Amenities: Themed gardens, gallery | None |
| spa, party-hall | Amenities, gallery | None |
| family-site-visit | Enquiry pop-up side panel (desktop) | Decorative |

Not used, left in `images/`: `slp` (a generic city map, not the project's location), `smp` (a site layout of a different tower project), `sup` (generic floor plans), `flags.webp` (a country-flag sprite). The price cards have no images until real photos of the plots, villas and apartments are supplied.
