import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitsInViewport, clampToViewport, placeOnAxis } from './placeOnAxis.js';

test('fitsInViewport checks both edges with the margin', () => {
  assert.equal(fitsInViewport(10, 100, 200, 10), true);
  assert.equal(fitsInViewport(9, 100, 200, 10), false);
  assert.equal(fitsInViewport(90, 100, 200, 10), true);
  assert.equal(fitsInViewport(91, 100, 200, 10), false);
});

test('fitsInViewport accepts a different margin for each edge', () => {
  assert.equal(fitsInViewport(85, 100, 200, { start: 10, end: 15 }), true);
  assert.equal(fitsInViewport(86, 100, 200, { start: 10, end: 15 }), false);
});

test('clampToViewport keeps a panel that fits where it is', () => {
  assert.equal(clampToViewport(50, 100, 200, 10), 50);
});

test('clampToViewport moves the panel inside the margins', () => {
  assert.equal(clampToViewport(-30, 100, 200, 10), 10);
  assert.equal(clampToViewport(150, 100, 200, 10), 90);
  assert.equal(clampToViewport(150, 100, 200, { start: 10, end: 15 }), 85);
});

test('clampToViewport keeps the start visible when the panel is bigger than the viewport', () => {
  assert.equal(clampToViewport(50, 300, 200, 10), 10);
  assert.equal(clampToViewport(-50, 300, 200, 10), 10);
});

test('placeOnAxis uses the first candidate that fits', () => {
  assert.deepEqual(placeOnAxis({ candidates: [50, 0], size: 100, viewport: 200, margin: 10 }), { position: 50, candidate: 0 });
});

test('placeOnAxis flips to the next candidate when the first one does not fit', () => {
  assert.deepEqual(placeOnAxis({ candidates: [150, 20], size: 100, viewport: 200, margin: 10 }), { position: 20, candidate: 1 });
});

test('placeOnAxis clamps the first candidate when none fits', () => {
  assert.deepEqual(placeOnAxis({ candidates: [150, -60], size: 100, viewport: 200, margin: 10 }), { position: 90, candidate: -1 });
});

test('placeOnAxis with one candidate only clamps it', () => {
  assert.deepEqual(placeOnAxis({ candidates: [-20], size: 100, viewport: 200 }), { position: 0, candidate: -1 });
});
