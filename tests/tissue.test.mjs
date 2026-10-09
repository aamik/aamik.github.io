import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../main.js', import.meta.url), 'utf8');

test('analysis yields between slices and starts a cold tap hold only when ready', () => {
  const width = 600, height = 80;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const value = i < 40000 ? 90 : 220;
    data.set([value, value, value, 255], i * 4);
  }
  const pending = [];
  const canvas = { getContext: () => ({ drawImage() {}, getImageData: () => ({ data }) }) };
  let renders = 0;
  const start = source.indexOf('  function computeOtsu(');
  const end = source.indexOf('  // Mouse interactivity', start);
  const prepare = new Function('document', 'img', 'motion', 'setTimeout', 'scheduleRender', 'performance', `
    let imgLoaded = true, offCanvas, offCtx, gridW, gridH, grid, visited, threshold;
    let gridReady = false, touchActive = true, touchUntil = Infinity;
    ${source.slice(start, end)}
    initGrid();
    return () => ({ gridReady, threshold, grid, touchUntil });
  `);
  const state = prepare({ createElement: () => canvas }, { naturalWidth: width, naturalHeight: height },
    { matches: false }, callback => pending.push(callback), () => renders++, { now: () => 500 });
  assert.equal(state().gridReady, false);
  assert.equal(renders, 0);
  assert.equal(pending.length, 1);
  while (pending.length) pending.shift()();
  const result = state();
  assert.equal(result.gridReady, true);
  assert.equal(result.threshold, 98); // Otsu split at 90, with the existing +8 bias.
  assert.equal(result.touchUntil, 1700);
  assert.equal(renders, 1);
  assert.equal(result.grid.filter(lum => lum < result.threshold).length, 40000);
});
