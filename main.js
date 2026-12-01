/* ═══════════════════════════════════════════════════════
   Aapo Mikkola Portfolio - Main JS v3
   Illustrative tissue heatmap, scroll reveals and navigation
   ═══════════════════════════════════════════════════════ */

// ─── Magic Wand WSI Interaction ───
// Loads the big WSI image, computes an Otsu threshold for tissue detection,
// and implements a "magic wand" style flood-fill selection on mouse hover.
function initMagicWand() {
  const canvas = document.getElementById('bioCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const hero = document.getElementById('hero');
  const hint = hero ? hero.querySelector('.hero__hint') : null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Colour and opacity affect presentation only; the original tissue mask stays intact.
  const stops = [[35, 75, 190], [20, 175, 210], [250, 215, 75], [215, 45, 45]];
  const palette = Array.from({ length: 64 }, (_, i) => {
    const position = i / 63 * 3;
    const low = Math.min(2, Math.floor(position));
    const rgb = stops[low].map((value, c) => Math.round(value + (stops[low + 1][c] - value) * (position - low)));
    return `rgb(${rgb.join(',')})`;
  });
  let frame = 0;
  let visible = true;
  function scheduleRender() {
    if (!frame && visible && !document.hidden && imgLoaded && width && height) frame = requestAnimationFrame(render);
  }
  const img = new Image();

  let width = 0, height = 0; // canvas dimensions
  let sizeKey = '';
  let offCanvas, offCtx;
  let grid; // Exact luminance values; tissue classification uses the same threshold.
  let threshold, visited, visitGeneration = 0;
  // Enough space for four neighbors per cell at the maximum ~16,320-cell touch fill.
  const queue = new Int32Array(80001);
  const distances = new Uint16Array(80001);
  const background = document.createElement('canvas');
  let backgroundDirty = true;
  let lastFill = -Infinity;
  let selection = [];
  let selectionX = -9999, selectionY = -9999, selectionLimit = 0;
  let touchUntil = 0;
  let touchActive = false;
  let gridW, gridH;
  let gridReady = false;

  // State
  let highlights = new Map(); // One fading highlight per analysis pixel.
  let mouse = { x: -9999, y: -9999 };
  let imgLoaded = false;
  let renderParams = { scale: 1, offsetX: 0, offsetY: 0 };

  // Dwell tracking: grow effect after 1s of staying still
  let dwellStart = 0;
  let dwellPos = { x: -9999, y: -9999 };
  const DWELL_THRESHOLD = 1000; // ms before growth kicks in
  const DWELL_MOVE_TOLERANCE = 30; // px

  // 1. Otsu Thresholding
  function computeOtsu(histogram, total) {
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * histogram[i];
    let sumB = 0, wB = 0, wF = 0;
    let maxVar = 0, threshold = 0;
    for (let i = 0; i < 256; i++) {
      wB += histogram[i];
      if (wB === 0) continue;
      wF = total - wB;
      if (wF === 0) break;
      sumB += i * histogram[i];
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      const varBetween = wB * wF * (mB - mF) * (mB - mF);
      if (varBetween > maxVar) {
        maxVar = varBetween;
        threshold = i;
      }
    }
    // Bias threshold higher to capture more dark areas/stroma as tissue
    return threshold + 8;
  }

  // 2. Init Analysis Grid
  function initGrid() {
    if (!imgLoaded || offCanvas || motion.matches) return;

    // Ultra-high res analysis (1400px wide)
    const analysisScale = Math.min(1, 1400 / img.naturalWidth);
    const w = Math.floor(img.naturalWidth * analysisScale);
    const h = Math.floor(img.naturalHeight * analysisScale);

    offCanvas = document.createElement('canvas');
    offCanvas.width = w;
    offCanvas.height = h;
    offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    offCtx.drawImage(img, 0, 0, w, h);

    const imageData = offCtx.getImageData(0, 0, w, h);
    const data = imageData.data;
    gridW = w;
    gridH = h;
    grid = new Float64Array(w * h);
    visited = new Uint32Array(w * h);
    const histogram = new Uint32Array(256);
    let cursor = 0;
    function analyzeChunk() {
      // Bound each slice, instead of blocking input for one full 1.5M-pixel pass.
      const end = Math.min(cursor + 32768, grid.length);
      for (; cursor < end; cursor++) {
        const idx = cursor * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        grid[cursor] = lum;
        histogram[Math.round(lum)]++;
      }
      if (cursor < grid.length) {
        setTimeout(analyzeChunk, 0);
      } else {
        threshold = computeOtsu(histogram, grid.length);
        gridReady = true;
        if (touchActive && touchUntil === Infinity) touchUntil = performance.now() + 1200;
        scheduleRender();
      }
    }
    analyzeChunk();
  }

  // Mouse interactivity
  function updatePointer(e) {
    if (!imgLoaded || motion.matches) return;
    if (e.type === 'pointermove' && e.pointerType === 'touch') return;
    if (hint) hint.classList.add('is-hidden');
    if (!offCanvas) initGrid();
    const rect = hero.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    const dx = nx - dwellPos.x;
    const dy = ny - dwellPos.y;
    if (Math.sqrt(dx*dx + dy*dy) > DWELL_MOVE_TOLERANCE) {
      dwellStart = performance.now();
      dwellPos = { x: nx, y: ny };
    }
    if (mouse.x < -9000) selectionLimit = 0;
    touchActive = e.pointerType === 'touch';
    touchUntil = touchActive ? (gridReady ? performance.now() + 1200 : Infinity) : 0;
    mouse.x = nx;
    mouse.y = ny;
    scheduleRender();
  }
  function releasePointer() {
    mouse.x = -9999;
    dwellStart = 0;
    touchUntil = 0;
    touchActive = false;
  }
  // Prepare only when someone approaches the interactive hero, not on every visit.
  hero.addEventListener('pointerenter', initGrid, { passive: true });
  hero.addEventListener('pointermove', updatePointer, { passive: true });
  hero.addEventListener('pointerdown', updatePointer, { passive: true });
  hero.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') releasePointer(); }, { passive: true });
  hero.addEventListener('pointercancel', releasePointer, { passive: true });
  hero.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch') { touchUntil = gridReady ? performance.now() + 1200 : Infinity; scheduleRender(); }
  }, { passive: true });

  function triggerFloodFill(sx, sy, limit, tolerance = 50, allowFallback = true) {
    const startLum = grid[sy * gridW + sx];
    const targetIsTissue = startLum < threshold;
    if (++visitGeneration === 0xffffffff) { visited.fill(0); visitGeneration = 1; }
    const dwellMs = dwellStart > 0 ? performance.now() - dwellStart : 0;
    const dwellGrowth = dwellMs > DWELL_THRESHOLD ? Math.min((dwellMs - DWELL_THRESHOLD) / 75, 800) : 0;
    const maxDist = (touchActive ? 190 : 120) + Math.floor(dwellGrowth);
    // Restart the same random sequence for a seed: growing a stationary mask
    // extends the existing outline instead of choosing a new outline every tick.
    let randomState = ((sy * gridW + sx + 1) * 2654435761) >>> 0;
    const random = () => {
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      return randomState / 4294967296;
    };
    const born = performance.now();
    let head = 0, tail = 1, added = 0;
    queue[0] = sy * gridW + sx;
    distances[0] = 0;
    visited[queue[0]] = visitGeneration;
    while (head < tail && added < limit) {
      const id = queue[head];
      const dist = distances[head++];
      const cx = id % gridW, cy = Math.floor(id / gridW);
      const alpha = 0.85 + random() * 0.15;
      const previous = highlights.get(id);
      selection.push(id);
      highlights.set(id, {
        c: cx, r: cy, alpha, born: previous ? previous.born : born, refreshed: born,
        color: palette[Math.round(63 * (1 - Math.min(1, dist / Math.max(12, Math.sqrt(limit)))))],
      });
      added++;
      if (dist >= maxDist) continue;
      // Preserve right/left/down/up order and the original stochastic edge growth.
      for (let direction = 0; direction < 4; direction++) {
        const nx = cx + (direction === 0 ? 1 : direction === 1 ? -1 : 0);
        const ny = cy + (direction === 2 ? 1 : direction === 3 ? -1 : 0);
        if (nx < 0 || nx >= gridW || ny < 0 || ny >= gridH) continue;
        const next = ny * gridW + nx;
        if (visited[next] === visitGeneration) continue;
        const lum = grid[next];
        if ((lum < threshold) === targetIsTissue && Math.abs(lum - startLum) < tolerance) {
          visited[next] = visitGeneration;
          if (random() > 0.1 && tail < queue.length) {
            queue[tail] = next;
            distances[tail++] = dist + 1;
          }
        }
      }
    }
    // Tiny enclosed patches get one bounded retry with a wider luminance band.
    // Classification still prevents the selection spilling into the other tissue class.
    if (allowFallback && added < 80) {
      const widened = triggerFloodFill(sx, sy, limit, 80, false);
      if (widened < 80) {
        // For an isolated bubble, try one nearby patch of the same class.
        // Search only a 33px square, once per changed selection, never each frame.
        search: for (let radius = 2; radius <= 16; radius++) {
          for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
              const x = sx + dx, y = sy + dy;
              if (x < 1 || x >= gridW - 1 || y < 1 || y >= gridH - 1) continue;
              const id = y * gridW + x;
              if (visited[id] === visitGeneration || (grid[id] < threshold) !== targetIsTissue || Math.abs(grid[id] - startLum) >= 80) continue;
              const neighbors = [id - 1, id + 1, id - gridW, id + gridW];
              if (neighbors.filter(i => (grid[i] < threshold) === targetIsTissue).length < 3) continue;
              triggerFloodFill(x, y, limit, 80, false);
              break search;
            }
          }
        }
      }
    }
    return added;
  }


  function resize(nextWidth = width, nextHeight = height) {
    if (!nextWidth || !nextHeight) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextSizeKey = `${nextWidth}:${nextHeight}:${dpr}:${img.naturalWidth}`;
    if (nextSizeKey === sizeKey) return;
    sizeKey = nextSizeKey;
    backgroundDirty = true;
    width = nextWidth;
    height = nextHeight;
    // Set canvas resolution to match screen
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Calculate cover parameters with ZOOM
    const ZOOM = 1.25;
    if (img.naturalWidth) {
      const heroAspect = width / height;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      let scale, offsetX, offsetY;

      if (heroAspect > imgAspect) {
        scale = (width / img.naturalWidth) * ZOOM;
        offsetX = (width - img.naturalWidth * scale) / 2;
        offsetY = (height - img.naturalHeight * scale) / 2;
      } else {
        scale = (height / img.naturalHeight) * ZOOM;
        offsetX = (width - img.naturalWidth * scale) / 2;
        offsetY = (height - img.naturalHeight * scale) / 2;
      }
      renderParams = { scale, offsetX, offsetY };
    }
  }

  function render() {
    frame = 0;
    ctx.clearRect(0, 0, width, height);

    // Filter the static image only on resize/theme changes, not every animation frame.
    if (backgroundDirty && imgLoaded && img.naturalWidth) {
      background.width = canvas.width;
      background.height = canvas.height;
      const base = background.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      base.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { scale, offsetX, offsetY } = renderParams;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      base.globalAlpha = isDark ? 0.3 : 0.4;
      base.filter = isDark ? 'grayscale(10%) contrast(1.2)' : 'contrast(1.1)';
      base.drawImage(img, offsetX, offsetY, img.naturalWidth * scale, img.naturalHeight * scale);
      backgroundDirty = false;
    }
    ctx.drawImage(background, 0, 0, width, height);
    const now = performance.now();
    if (touchActive && now > touchUntil) releasePointer();

    // Continuous Wand Trigger
    if (imgLoaded && gridReady && mouse.x > -9000 && now - lastFill >= 50) {
       const { scale, offsetX, offsetY } = renderParams;
       const imgX = (mouse.x - offsetX) / scale;
       const imgY = (mouse.y - offsetY) / scale;
       const analysisScale = offCanvas.width / img.naturalWidth;
       const anaX = imgX * analysisScale;
       const anaY = imgY * analysisScale;
       const blockSize = 1;
       const gx = Math.floor(anaX / blockSize);
       const gy = Math.floor(anaY / blockSize);

       if (gx >= 0 && gx < gridW && gy >= 0 && gy < gridH) {
         const cellScale = renderParams.scale / analysisScale;
         const moved = Math.hypot(gx - selectionX, gy - selectionY) * cellScale > 4;
         const growth = dwellStart > 0 ? Math.max(0, Math.min((now - dwellStart - DWELL_THRESHOLD) / 75, 800)) : 0;
         // Grow in small steps, avoiding a fresh traversal for every frame.
         const limit = (touchActive ? 3600 : 600) + Math.floor(growth * 16 / 120) * 120;
         if (moved || limit !== selectionLimit) {
           if (moved) {
             // Keep a brief trail, rather than accumulating seconds of old selections.
             for (const h of highlights.values()) h.refreshed = Math.min(h.refreshed, now - 1000);
           }
           selection = [];
           if (moved) { selectionX = gx; selectionY = gy; }
           selectionLimit = limit;
           triggerFloodFill(selectionX, selectionY, limit, touchActive ? 68 : 50);
         } else {
           for (const id of selection) {
             const h = highlights.get(id);
             if (h) h.refreshed = now;
           }
         }
         lastFill = now;
       }
    }

    if (highlights.size > 0) {

       if (imgLoaded && offCanvas) {
         const analysisScale = offCanvas.width / img.naturalWidth;
         const blockSize = 1; // matches initGrid
         const finalScale = (blockSize / analysisScale) * renderParams.scale;
         const startX = renderParams.offsetX;
         const startY = renderParams.offsetY;

         for (const [id, h] of highlights) {
           const age = now - h.refreshed;
           const decay = Math.pow(0.96, age / (1000 / 60));
           if (decay < 0.01) { highlights.delete(id); continue; }
           const screenX = startX + h.c * finalScale;
           const screenY = startY + h.r * finalScale;

           const progress = Math.min(1, (now - h.born) / 160);
           const fadeIn = progress * progress * (3 - 2 * progress);
           ctx.fillStyle = h.color;
           ctx.globalAlpha = h.alpha * 0.95 * fadeIn * decay;
           ctx.fillRect(screenX, screenY, finalScale, finalScale);

         }
         ctx.globalAlpha = 1;
       }
    }
    if (!motion.matches && (mouse.x > -9000 || highlights.size)) scheduleRender();
  }

  window.addEventListener('resize', () => { resize(); scheduleRender(); });
  new ResizeObserver(([entry]) => {
    const box = entry.borderBoxSize[0];
    resize(box.inlineSize, box.blockSize);
    scheduleRender();
  }).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { mouse.x = -9999; highlights.clear(); selection = []; selectionLimit = 0; }
    scheduleRender();
  }).observe(hero);
  document.addEventListener('visibilitychange', scheduleRender);
  new MutationObserver(() => { backgroundDirty = true; scheduleRender(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme'],
  });
  motion.addEventListener('change', () => {
    mouse.x = -9999;
    highlights.clear();
    scheduleRender();
  });
  img.onload = () => {
    imgLoaded = true;
    resize();
    scheduleRender();
  };
  img.src = '/images/wsi_big.webp';
}

// ─── Scroll Reveal ───
function initScrollReveal() {
  document.documentElement.classList.add('reveal-ready');
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
      }
    }),
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );
  els.forEach(el => observer.observe(el));
}

// ─── Scrollspy ───
function initScrollspy() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav__link');
  if (!sections.length || !links.length) return;
  let pending = false;
  let activeId = null;
  const onScroll = () => {
    pending = false;
    const scrollY = window.scrollY + 90;
    let currentId = '';
    // Read all positions before updating classes, and write only when selection changes.
    sections.forEach(s => { if (s.offsetTop <= scrollY) currentId = s.id; });
    if (currentId === activeId) return;
    activeId = currentId;
    links.forEach(l => {
      const active = l.getAttribute('href') === `#${currentId}`;
      l.classList.toggle('active', active);
      if (active) l.setAttribute('aria-current', 'location');
      else l.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  requestAnimationFrame(onScroll);
}

// ─── Hamburger ───
function initHamburger() {
  const btn = document.querySelector('.nav__hamburger');
  const menu = document.querySelector('.nav__links');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('open');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      btn.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
      btn.focus();
    }
  });
  document.querySelectorAll('.nav__link').forEach(l => {
    l.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
    });
  });
}

// ─── Theme Toggle ───
function initThemeToggle() {
  const btn = document.querySelector('.nav__theme-toggle');
  if (!btn) return;
  const initialDark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.setAttribute('aria-pressed', String(initialDark));
  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    btn.setAttribute('aria-pressed', String(!isDark));
    try { localStorage.setItem('theme', next); } catch { /* Theme still works for this visit. */ }
  });
}

function hideIfMissing(selector, value) {
  if (value) return;
  document.querySelectorAll(selector).forEach(el => {
    el.remove();
  });
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  initMagicWand();
  initScrollReveal();
  initScrollspy();
  initHamburger();
  initThemeToggle();

  // Handwritten notebook date, auto-set to today
  const dateEl = document.querySelector('.section__date');
  if (dateEl) {
    const d = new Date();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    dateEl.textContent = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  // Reconstruct contact links only on a trusted user click; never inject them into the DOM on load.
  const contactMask = [73, 19, 117, 42, 91, 163, 29, 211];
  const decodeContact = data => {
    const bytes = Uint8Array.from(data.slice().reverse(), (v, i) => v ^ contactMask[i % contactMask.length] ^ ((i * 13) & 0xff));
    return new TextDecoder().decode(bytes);
  };
  const bindProtectedLink = (selector, data, open) => {
    const present = Array.isArray(data) && data.length > 0;
    if (present) {
      document.querySelectorAll(selector).forEach(el => {
        el.addEventListener('click', e => {
          e.preventDefault();
          if (!e.isTrusted) return;
          open(decodeContact(data));
        });
      });
    }
    hideIfMissing(selector, present);
  };

  bindProtectedLink('[data-email-link]', typeof __EMAIL_DATA__ !== 'undefined' ? __EMAIL_DATA__ : null, url => {
    window.location.href = url;
  });
  bindProtectedLink('[data-telegram-link]', typeof __TELEGRAM_DATA__ !== 'undefined' ? __TELEGRAM_DATA__ : null, url => {
    window.open(url, '_blank', 'noopener,noreferrer');
  });
});
