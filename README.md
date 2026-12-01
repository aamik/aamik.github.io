# Aapo Mikkola — Personal CV / Portfolio

Single-page portfolio site for a medical AI engineer and life scientist.

Build-quality assessment and next steps: [Site review](docs/site-review.md).

## Tech Stack

- **Vite** — build tool, dev server, asset optimization
- **Vanilla HTML/CSS/JS** — no frameworks, no dependencies beyond Vite
- **Google Fonts** — Inter, Spectral, JetBrains Mono and Caveat

## Architecture

```
.
├── index.html          # Single-page structure and metadata
├── style.css           # Full design system
├── main.js             # Canvas interaction, scroll reveals, theme toggle
├── no-script.css       # Navigation/content fallback without JavaScript
├── tests/              # Source, asset and metadata checks
├── docs/site-review.md # Quality assessment and roadmap
├── public/
│   ├── images/         # Optimized assets
│   ├── sitemap.xml     # Canonical page location
│   ├── robots.txt      # Crawler policy
│   └── _headers        # Host-specific header hints; not enforced by GitHub Pages
├── .github/workflows/
│   └── deploy.yml      # GitHub Pages deployment via Actions
└── .env                # Optional local contact config; never commit
```

## Key Implementations

### Visual Design
- **4-color domain system**: Teal (AI/ML), Forest Green (Biomedical), Gold (Infrastructure), Purple (Analytical)
- **Light default with dark mode**: Light theme by default; explicit dark-mode toggle is restored via an inline `<head>` script before first paint
- **Notebook texture**: Ruled lines, margin lines, H&E stain colors, handwritten dates
- **WSI canvas interaction**: TCGA-COAD tissue background with smooth, illustrative heatmap selection on pointer hover or touch (with a subtle tap cue on touch devices); not model output
- **Contact micrograph**: Circular confocal FLIP (Fluorescence Loss in Photobleaching) image from personal wet-lab work, credited in the footer
- **Domain divider**: Four-colour gradient bar below the name

### Performance
- **WebP hero image**: approximately 1.6 MB; original boundary-sensitive tissue selection with heatmap colours and a short opacity fade-in; canvas rests after the pointer leaves and the overlay fades, and stays static with reduced motion
- **Gallery JPGs**: Lazy-loaded, async-decoded, and stripped of EXIF/XMP metadata
- **Compact secondary assets**: 29 KB WebP grain tile, 6.5 KB WebP contact micrograph, 3 KB navigation PNG, and a 1200×630 JPEG social preview (`og-card.jpg`)
- **Chunked analysis** prepares the tissue grid in bounded slices; stationary selections are cached

### Accessibility
- Skip-to-content link
- `prefers-reduced-motion` respects user settings
- `:focus-visible` keyboard-only focus rings
- Semantic HTML, ARIA labels on interactive elements, and `aria-current` on the active section link
- Mobile navigation remains available without JavaScript
- Skills wrap at increased text sizes; print and forced-colour fallbacks remain available
- Automated checks do not establish full WCAG conformance; physical-device and screen-reader checks remain manual

### Security & Privacy
- **No backend, no cookies, no forms, no analytics**
- **Contact link obfuscation**: `VITE_EMAIL_B64` and `VITE_TELEGRAM` are encoded at Vite build time into XOR-masked byte arrays and reconstructed only inside a trusted user click event (`mailto:` and `t.me/` URLs are never written into the initial DOM)
- **Frontend env is not secret**: `VITE_*` values are embedded into the built site if used
- **CSP**: No Content-Security-Policy is currently configured
- **Referrer policy**: `strict-origin-when-cross-origin` in HTML; GitHub Pages does not enforce the host-specific `_headers` file
- **Permissions-Policy intent**: Camera, microphone, geolocation denied via `_headers` on hosts that support it
- **robots.txt**: Requests that GPTBot, CCBot, anthropic-ai and Google-Extended do not crawl; this is not access control

### SEO
- Open Graph + Twitter Card (`summary_large_image` with `og-card.jpg`)
- JSON-LD structured data (`Person` schema)
- Semantic heading hierarchy and consistent `target="_blank" rel="noopener noreferrer"` on external links

## Development

```bash
npm ci
npm run check        # Syntax, anchors, local assets, sharing metadata and analysis preparation
npm run dev          # Local dev server
npm run dev -- --host  # Expose to LAN (mobile testing)
npm run build        # Production build → dist/
```

## Deployment

Built for **GitHub Pages** at the site root (`https://aamik.github.io/`) when deployed from the
`aamik.github.io` repository or an equivalent custom-domain Pages site.

```bash
npm run build
# Deploy dist/ via GitHub Actions
```

### Optional Build Variables
- `VITE_EMAIL_B64` — Base64-encoded email address (GitHub Actions **Repository secret**)
- `VITE_TELEGRAM` — Telegram URL (GitHub Actions **Repository secret**)

If omitted, the corresponding contact links are removed from the rendered page. These links are also hidden without JavaScript; the GitHub contact link remains available.

The deployment workflow (`.github/workflows/deploy.yml`) uses separate `build` and `deploy` jobs on Node 24 Pages actions (`configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`), running `npm run check` before building and deploying `dist/`. Browser and Lighthouse checks are documented in the site review; they are separate from these source checks.

## License

© 2026 Aapo Mikkola. All rights reserved for original site content.

The tissue background is credited to the TCGA Research Network and the contact confocal FLIP micrograph is credited in the site footer.
