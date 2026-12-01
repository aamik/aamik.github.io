# Site review and next phase

Updated on 2026-12-01 (initial review 2026-10-09). Includes live PageSpeed Insights measurements on `https://aamik.github.io/` (2026-11-28) and local source/build verification (2026-12-01).

## Assessment

As a personal portfolio, this is approximately **8.5/10** by editorial judgement, not a formal grading rubric. The notebook identity is coherent and distinctive. The pathology interaction and personal confocal FLIP micrograph connect the design directly to the work, and the personal gallery adds character. The strongest technical choices are a small vanilla stack, semantic HTML, native navigation, reduced-motion support, graceful fallbacks, clean CI deployment, and strong live desktop/mobile Lighthouse scores.

The main remaining opportunity is **content and proof of work**. The thesis section is grounded and credible, while non-thesis projects and experience would benefit from short case studies and real output visuals so visitors can see concrete deliverables without digging through repositories.

| Area | Assessment | Next improvement |
| --- | --- | --- |
| Visual identity | Strong, consistent, and aligned with the domain (including a 1200×630 sharing card) | Add real project output images in the existing style |
| Engineering | Clean vanilla stack; CSS/JS consolidated; two-job Node 24 CI with `npm run check` gate | Keep a small repeatable browser smoke test if further interaction changes are made |
| Performance | Strong live results (Desktop 100, Mobile 97 on PageSpeed Insights; 0 ms TBT, 0 CLS) | Optional: lighter hero tissue asset if Mobile Speed Index (4.2 s) ever needs further reduction |
| Basic accessibility | Keyboard, motion, print, enlarged-text, subgrid alignment, and no-script coverage | Physical-device, screen-reader, and Safari/Firefox checks |
| Employer usefulness | Clear interdisciplinary background and substantial thesis research | Short case studies with personal contribution, decisions, and evidence |
| Privacy and discoverability | No analytics/forms/backend; EXIF stripped from gallery JPEGs; unused images removed | Keep asset provenance and research limitations visible |

## Changes in the Nov–Dec 2026 pass

- **Image hygiene and optimization:** Removed five unused images (~1 MB) from `public/images/`, losslessly stripped EXIF/XMP metadata from all nine gallery JPEGs, converted `flip_single.png` (312 KB) to `flip_single.webp` (6.5 KB), and resized/compressed `favicon.png` (448 KB → 208 KB, 512×492).
- **Social sharing preview:** Added a 1200×630 JPEG preview card (`public/images/og-card.jpg`) matching the notebook/four-colour identity and switched Twitter metadata to `summary_large_image`.
- **CSS/JS cleanup and semantics:** Consolidated the bottom override block and duplicate `@media` blocks in `style.css`, removed unused legacy CSS rules and dead `initClickableCards()` in `main.js`, moved inline styles to CSS classes, fixed `#skills` sub-group headings to `<h3>`, unified alternating `.section` / `.section--alt` backgrounds, and unified external links to `target="_blank" rel="noopener noreferrer"`.
- **Visual and UX polish:**
  - Light mode kept as default for first-time visitors, with an inline `<head>` script restoring saved dark mode before first paint.
  - Aligned `#skills` pill grids across columns via CSS `subgrid` so shorter headings (`Biomedical`) stay level with two-line headings.
  - Switched thesis methods bullets (`Engineering and study design`) to a single-column list matching surrounding paragraph measure.
  - Made `.hero__content` left/right padding symmetric (`max-width: 580px`).
  - Cropped the contact FLIP cell micrograph to a circular frame with a calm hover transition and added confocal FLIP attribution in the footer.
  - Added a subtle touch-device concentric tap-ripple cue on the upper H&E tissue in `#hero` that fades out on first interaction and stays hidden in no-script, print, and reduced-motion modes.
- **Deployment hardening:** Split `.github/workflows/deploy.yml` into `build` and `deploy` jobs (`needs: build`, `cancel-in-progress: false`) and updated Pages actions to Node 24 (`configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`).

## Earlier pass (2026-10-09, retained)

- Preserved the normal layout, colours, hero-chip order and selection rules.
- Tissue analysis runs in bounded slices when the hero is approached. A cold touch retains its display time after analysis completes.
- Canvas dimensions use values supplied by `ResizeObserver`, avoiding synchronous layout reads during initialization.
- Compressed the notebook grain into a 29 KB WebP and the navigation icon to 3 KB PNG.
- Added navigation and immediate hero text for visitors without JavaScript (`no-script.css`), `aria-current` on the active nav link, canonical metadata, sitemap, HTML referrer policy, and five tests in `npm run check`.
- Local font hosting and a more elaborate navigation-position cache were tested and reverted; Google Fonts delivery remains ([web.dev's font guidance](https://web.dev/articles/font-best-practices)).

## Verification

- **Live PageSpeed Insights (2026-11-28, Lighthouse 13.6.0 on `https://aamik.github.io/`):**
  - **Desktop:** **100 performance, 100 accessibility, 100 best practices, 100 SEO** (FCP 0.4 s, LCP 0.4 s, TBT 0 ms, CLS 0, Speed Index 0.4 s).
  - **Mobile (Slow 4G, Moto G Power):** **97 performance, 100 accessibility, 100 best practices, 100 SEO** (FCP 1.5 s, LCP 1.5 s, TBT 0 ms, CLS 0, Speed Index 4.2 s). The remaining 3 points on Mobile Speed Index come from the 1.6 MB `wsi_big.webp` completing download after initial text paint. These are single-run synthetic measurements.
- **Local checks & CI (2026-12-01):** `npm run check` (5/5 tests), `npm run build` (`vite v6.4.6`), `npm audit` (0 vulnerabilities), and live GitHub Actions Pages deployment (`build` + `deploy` jobs on Node 24) all passed.
- **Limitations:** Automated accessibility scores are only one part of the assessment ([WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/)). A full conformance audit, screen-reader session, real-phone daylight check, and Safari/Firefox pass remain open.

To repeat the basic checks, run `npm ci`, `npm run check`, and `npm run build`. For live auditing, use PageSpeed Insights or DevTools Lighthouse in a clean/private window against `npm run preview` or the deployed URL.

## Recommended next phase: show the work

1. **Give each featured project a short case study.** State the problem, personal contribution, one or two important decisions, what was checked, and the result or limitation. Put the summary on the page and link to deeper repository documentation. Keep the thesis's internal evaluation distinct from clinical validation.
2. **Add real output visuals.** A public-data pathology pipeline diagram, an ABM dashboard screenshot and an RL replay would communicate more than additional technology badges. Use an RL replay only when a runnable checkpoint is available; otherwise show the observation/control pipeline. Give visuals captions and identify their data/run context. Use click-to-play video with a poster, rather than autoplay.
3. **Make the generalist evidence concrete.** A small, documented software or infrastructure project would support the Linux and systems claims. Explain a problem solved and how the result was checked. Keep private configuration and network details out of public material.
4. **Tighten skills and experience.** Reframe `#experience` with concrete roles/deliverables where possible, and trim broad abstract skill pills or tie key tools to where they were used.
5. **Clarify practical availability.** Add the kinds of roles/collaborations sought, LinkedIn once ready, an optional CV download, and the expected CS degree date once confirmed. Keep the concise, personal voice.

The next iteration should prioritize evidence and visitor understanding while preserving the current visual identity and technical baseline.
