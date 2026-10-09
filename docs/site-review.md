# Site review and next phase

Reviewed on 2026-10-09. This assessment concerns the local production build. It does not establish the state of the deployed GitHub Pages site.

## Assessment

As a personal portfolio, this is approximately **8/10** by editorial judgement, not a formal grading rubric. The notebook identity is coherent and distinctive. The pathology interaction connects the design to the work, and the personal gallery adds character. The strongest technical choices are a small vanilla stack, semantic HTML, native navigation, reduced-motion support, graceful fallbacks, and a reproducible build.

The main opportunities are mobile loading and stronger proof of work. The research and project descriptions contain useful substance, but visitors still have to infer what the author personally built and what the results looked like. A technical reviewer will also notice that the stylesheet contains historical rules and that most browser checks are manual. Neither calls for a redesign.

| Area | Assessment | Next improvement |
| --- | --- | --- |
| Visual identity | Strong, consistent and relevant to the work | Add real project output images in the existing style |
| Engineering | Appropriate stack; source checks now gate deployment | Keep a small repeatable browser smoke test when further interaction changes are made |
| Performance | Good desktop experience; mobile lab loading remains moderate | Profile initial style/layout work and image delivery before another visual change |
| Basic accessibility | Keyboard, motion, print, enlarged-text and no-script coverage | Physical-device, screen-reader and non-Chromium checks |
| Employer usefulness | Clear interdisciplinary background and substantial research | Short case studies with personal contribution, decisions and evidence |
| Privacy and discoverability | No analytics/forms/backend; clear public metadata | Keep asset provenance and research limitations visible |

## Changes in this pass

- Preserved the normal layout, colours, hero-chip order and selection rules.
- Tissue analysis runs in bounded slices when the hero is approached. A cold touch retains its display time after analysis completes. This avoids doing the analysis for visitors who never interact with the image.
- Canvas dimensions use values supplied by ResizeObserver, avoiding synchronous layout reads during initialization.
- Compressed the existing notebook grain into a 29 KB WebP, replacing its 128 KB PNG. The small navigation PNG was reduced from 15 KB to 3 KB without changing its pixels. The tissue image was not recompressed.
- Fixed skills overflow at 200% text size. The grid keeps the same normal column layout; labels and badges can wrap when space is insufficient.
- Added navigation and immediate hero text for visitors without JavaScript. Script-dependent contact links are hidden in that mode; GitHub remains available.
- Added `aria-current` to the active navigation link, canonical metadata, absolute sharing-image URLs and the sitemap already advertised by robots.txt. Role wording is aligned across page title, sharing titles and structured data.
- Added an HTML referrer policy. The host-specific `_headers` file remains unenforced by GitHub Pages; no server-header or CSP claim is made.
- Added `npm run check` and five focused tests, run before the deployment build. Fixed the README link to an ignored local TODO by linking this public review instead.

Local font hosting and a more elaborate navigation-position cache were tested and reverted after they did not improve the mobile audit consistently. The original Google Fonts delivery remains. Font-hosting changes should be measured rather than assumed faster; [web.dev's font guidance](https://web.dev/articles/font-best-practices) makes the same distinction.

## Verification

The final mobile Lighthouse navigation run scored **68 performance, 100 accessibility, 100 best practices and 100 SEO**. The baseline scored 68/100/96/100. Final mobile metrics: FCP 4.7 seconds, LCP 4.7 seconds, total blocking time 20 ms and cumulative layout shift 0.013. These are single-run synthetic measurements; the mobile loading score has not materially improved. The smaller transfers and responsive analysis preparation should not be represented as a general load-speed win.

The final desktop run scored **91 performance, 100 accessibility, 100 best practices and 100 SEO**, with FCP 0.9 seconds, LCP 1.3 seconds, total blocking time 90 ms and no layout shift. Desktop loading is substantially stronger than the throttled mobile result.

Source tests cover anchor targets, local assets, sharing metadata, no-script navigation and bounded analysis/cold-touch readiness. Production build and whitespace checks passed. Browser checks cover loaded-font light/dark layouts at 320, 390, 768 and 1440 pixels; keyboard skip/menu behaviour; no-script navigation; reduced motion; print; forced colours; and 200% text resizing. Screenshots were inspected, including the final normal desktop/mobile hero and three-column skills view. Cold-touch display time, stationary jitter, native touch scrolling and reduced-motion canvas checks also passed.

Automated accessibility scores are only one part of the assessment. The [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) includes requirements that need manual evaluation. A full conformance audit, screen-reader session, real-phone daylight test and Safari/Firefox session have not been performed.

To repeat the basic checks, run `npm ci`, `npm run check` and `npm run build`. For browser checks, run `npm run preview` and inspect the production preview. Run Lighthouse Navigation separately with its Mobile and Desktop presets, without another browser test running. Browser checks and source tests have different scopes.

## Recommended next phase: show the work

1. **Give each featured project a short case study.** State the problem, personal contribution, one or two important decisions, what was checked, and the result or limitation. Put the summary on the page and link to deeper repository documentation. Keep the thesis's internal evaluation distinct from clinical validation.
2. **Add real output visuals.** A public-data pathology pipeline diagram, an ABM dashboard screenshot and an RL replay would communicate more than additional technology badges. Use an RL replay only when a runnable checkpoint is available; otherwise show the observation/control pipeline. Give visuals captions and identify their data/run context. Use click-to-play video with a poster, rather than autoplay.
3. **Make the generalist evidence concrete.** A small, documented software or infrastructure project would support the Linux and systems claims. Explain a problem solved and how the result was checked. Keep private configuration and network details out of public material.
4. **Replace subjective skill levels with evidence where useful.** “Expert” is hard to assess. A short link or note such as “used in thesis pipeline,” “implemented in this project,” or “deployed and maintained” is more useful when supported by the work. Do this as a separate content decision.
5. **Clarify practical availability.** Add the kinds of roles/collaborations sought, a current CV download, and the expected CS degree date once confirmed. Keep the concise, personal voice.
6. **Create a proper sharing preview.** A 1200×630 composition with the name, role, four-colour identity and an appropriately credited tissue crop would make a shared link more informative than the current icon. A portrait is optional; the existing personal gallery already supplies personality.

The next iteration should prioritize evidence and visitor understanding. Preserve the present design while adding these concrete project details.
