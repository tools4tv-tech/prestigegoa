# Image manifest

Every image the page uses, where it lives and where it appears. Generated after the clean-up on 24 Dec 2026: anything the page did not reference was removed.

**Important:** none of these are photographs of the Prestige Seascapes development. They are representative images and artist's-impression-style renders. The page labels them as such (gallery note and footer disclaimer). Replace them with developer-approved renders when available, keeping the same file names or updating `index.html`.

## How files are organised

- Each image exists only as responsive WebP files named `<name>-<width>w.webp`, loaded through `srcset` (800 px plus a larger size, capped at the original width).
- The original `.jpg` masters were removed in the clean-up, because the page never loads them. The largest WebP of each image is at the original resolution, so use it if you need to re-export.
- Names are lowercase and hyphenated, and describe what the image shows.

| Folder | Contents |
|---|---|
| `architecture/` | Courtyards, arches and stone villas |
| `villas/clifftop-villa-pool-sea-sunset-dusk` | 800w, 1600w | Integrated development (Premium apartments card) | Supplied by client |
| `villas/` | Villa exteriors |
| `interiors/` | Living, dining, bedroom and bath interiors |
| `landscape/` | Gardens, walkways and water features |
| `resort/` | Pools, spa, party hall and dining |
| `galleria/` | Retail streets and promenades |
| `goa-location/` | Coastline aerials |
| `brand/` | Prestige Group logo and the social share image |

## Images (42)

| Image | Web versions | Used in | Notes |
|---|---|---|---|
| `architecture/bougainvillea-arcade-pool-terrace` | 800w, 1024w | Architecture |  |
| `architecture/courtyard-fountain-olive-trees` | 800w, 896w | Architecture |  |
| `architecture/hillside-villa-arched-terrace` | 700w | Gallery |  |
| `architecture/moorish-courtyard-arches-fountain` | 800w, 1024w | Gallery |  |
| `architecture/stone-arch-reflecting-pool` | 800w, 1200w | Menu overlay |  |
| `architecture/stone-manor-pine-courtyard` | 800w, 980w | Gallery |  |
| `architecture/stone-villa-arched-loggia` | 800w, 896w | Gallery |  |
| `galleria/arcaded-high-street-palms` | 800w, 1024w | Integrated development |  |
| `galleria/white-arcade-promenade-palms` | 800w, 1080w | Galleria |  |
| `goa-location/goa-coastline-beach-aerial` | 800w, 1600w | Integrated development |  |
| `interiors/arched-living-room-fireplace` | 800w | Gallery |  |
| `interiors/arched-window-living-sea-view` | 800w, 1024w | Residential collection |  |
| `interiors/bedroom-sea-view-terrace` | 800w | Gallery |  |
| `interiors/dining-room-sliding-glass-garden` | 800w, 1600w | Gallery |  |
| `interiors/double-height-kitchen-living-sea-view` | 800w, 1600w | Gallery |  |
| `interiors/open-kitchen-dining` | 800w, 1100w | Gallery |  |
| `interiors/stone-bathtub-sunlit-bathroom` | 800w, 1600w | Gallery |  |
| `interiors/travertine-living-room-courtyard-pool` | 800w, 1600w | Final enquiry |  |
| `landscape/bougainvillea-stone-garden-path` | 800w, 1600w | Landscape |  |
| `landscape/cypress-formal-garden-sea-view` | 800w, 1529w | Gallery |  |
| `landscape/lavender-olive-garden-path` | 800w, 1024w | Gallery |  |
| `landscape/olive-tree-garden-steps` | 660w | Gallery |  |
| `landscape/paved-walkway-olive-trees` | 800w, 1600w | Landscape |  |
| `landscape/sculpture-garden-cypress-walk` | 800w, 1000w | Landscape card: Two dedicated access points | Client-supplied. |
| `landscape/pavilion-pool-lily-cascade-sunset-wide` | 1000w, 1672w | Landscape band (desktop and tablet) | Client-supplied. |
| `landscape/pavilion-pool-lily-cascade-sunset` | 800w, 1212w | Landscape band (phones, up to 768px) | Client-supplied; same scene, square crop. |
| `landscape/water-channel-garden-palms` | 800w, 1200w | Gallery |  |
| `resort/banquet-hall-vaulted-ceiling` | 800w, 1290w | Resort |  |
| `resort/sunset-infinity-pool-palms-arched-terrace` | 800w, 1024w | Integrated development (Luxury resort card) | Client-supplied. |
| `resort/grand-ballroom-chandeliers` | 800w, 1600w | Gallery |  |
| `resort/poolside-cabana-sunset` | 800w, 1200w | Resort |  |
| `resort/resort-arcade-terrace-lagoon-pool` | 800w, 1600w | Gallery |  |
| `resort/sea-view-fine-dining` | 800w, 1280w | Gallery |  |
| `resort/sea-view-restaurant-lanterns` | 800w, 1280w | Galleria |  |
| `resort/spa-treatment-room-plunge-pool` | 800w, 1600w | Resort |  |
| `resort/stone-spa-treatment-room` | 800w, 1024w | Gallery |  |
| `resort/sunset-infinity-pool-palms-sea` | 800w, 1600w | Introduction | Supplied by client |
| `resort/terraced-resort-infinity-pool` | 800w, 1600w | Resort | Client-supplied. |
| `villas/aerial-villa-pool-gardens-sea-sunset` | 800w, 1280w | Residential collection | Supplied by client |
| `villas/villa-terraces-pool-sea-view` | 800w, 1024w (in the file named 1200w) | Residential collection | Client-supplied, 1024×1536 portrait. |
| `villas/white-villa-fountain-courtyard-dusk` | 800w, 1600w | Architecture |  |
| `villas/white-villa-rotunda-entrance` | 800w, 1600w | Integrated development |  |

## Brand and other files

| File | Used in | Notes |
|---|---|---|
| `brand/prestige-group-logo.png` | Header, legacy section, privacy page | Low resolution (48×59). Replace with an official high-resolution or SVG logo if you are authorised to use one. |
| `brand/og-share.png` | Social share preview (`og:image`) | Shows the older design; regenerate at 1200×630 with the Prestige Seascapes name. |
| `favicon.ico` (site root), `assets/icons/favicon-32.png`, `favicon-48.png`, `apple-touch-icon.png` | Browser tab, bookmarks, iPhone home screen | Made from `brand/prestige-group-logo.png` (48×59). Low resolution: replace with an official high-resolution logo when available and regenerate. |

## Videos

| File | Size | Used in | Notes |
|---|---|---|---|
| `videos/prestige-goa-hero.mp4` | 702×396, 77 s, H.264, muted, 4.3 MB | Hero (framed; above the text on phones) | Third-party footage, not the Prestige Seascapes development. Trimmed to end before the original's "Nicolas Group" logo; audio removed. Confirm rights; replace with a 1920×1080 film when available. |
| `videos/prestige-goa-hero-poster.webp` | 702×396 | Hero poster / fallback | Shown until the video starts playing. |

## Not in the repository

`/images/` (`slp`, `smp`, `sup`, `flags`) is git-ignored and never deployed; it belongs to other projects. Removed in the clean-up: unused stock images, the third-party-brand galleria photos, the old SVG illustrations, the first hero image, the `.jpg` masters and the untrimmed source video. Files that were in an earlier commit (the SVG illustrations and the old `photos/` set) can be recovered from git history; the rest were never committed.
