import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutSegments, placeLabels } from './segments.js';

const sizes = (segments, scale) => layoutSegments(segments, scale).map(({ segment, size }) => [segment?.id ?? null, size]);

test('the scale goes from the first start to the last end', () => {
  assert.deepEqual(
    sizes([{ id: 'a', start: 10, end: 15 }, { id: 'b', start: 15, end: 20 }]),
    [['a', 50], ['b', 50]],
  );
});

test('the time between two segments is a gap', () => {
  assert.deepEqual(
    sizes([{ id: 'a', start: 0, end: 5 }, { id: 'b', start: 8, end: 10 }]),
    [['a', 50], [null, 30], ['b', 20]],
  );
});

test('min and max add gaps and cut the segments', () => {
  assert.deepEqual(sizes([{ id: 'a', start: 5, end: 8 }], { min: 0, max: 10 }), [[null, 50], ['a', 30], [null, 20]]);
  assert.deepEqual(sizes([{ id: 'a', start: -5, end: 5 }, { id: 'b', start: 5, end: 50 }], { min: 0, max: 10 }), [['a', 50], ['b', 50]]);
  assert.deepEqual(
    sizes([{ id: 'before', start: -5, end: 0 }, { id: 'a', start: 0, end: 10 }, { id: 'after', start: 10, end: 12 }], { min: 0, max: 10 }),
    [['a', 100]],
  );
});

test('a segment with value begins where the previous one ends', () => {
  assert.deepEqual(sizes([{ id: 'a', value: 30 }, { id: 'b', value: 10 }]), [['a', 75], ['b', 25]]);
  assert.deepEqual(sizes([{ id: 'a', start: 5, value: 5 }, { id: 'b', value: 5 }], { max: 25 }), [['a', 25], ['b', 25], [null, 50]]);
});

test('an open segment reaches the next one or the end of the scale', () => {
  assert.deepEqual(sizes([{ id: 'a', start: 0, end: 10 }, { id: 'open', start: 10 }]), [['a', 100], ['open', 0]]);
  assert.deepEqual(sizes([{ id: 'a', start: 0, end: 5 }, { id: 'open', start: 5, end: null }], { max: 10 }), [['a', 50], ['open', 50]]);
  assert.deepEqual(
    sizes([{ id: 'open', start: 0 }, { id: 'a', start: 4, end: 10 }]),
    [['open', 40], ['a', 60]],
  );
  assert.deepEqual(layoutSegments([{ start: 3 }]).map(({ size, open }) => [size, open]), [[0, true]]);
});

test('the segments are sorted and the overlapped part is cut', () => {
  assert.deepEqual(sizes([{ id: 'b', start: 4, end: 10 }, { id: 'a', start: 0, end: 5 }]), [['a', 50], ['b', 50]]);
});

test('instant segments and strings are accepted, and no segments is an empty list', () => {
  assert.deepEqual(sizes([{ id: 'a', start: '0', end: '10' }, { id: 'b', start: '10', end: '10' }]), [['a', 100], ['b', 0]]);
  assert.deepEqual(layoutSegments(undefined), []);
  assert.deepEqual(layoutSegments([null], { min: 0, max: 10 }), []);
});

test('joined tells the segments without a gap before them', () => {
  const cells = layoutSegments([{ start: 0, end: 5 }, { start: 5, end: 6 }, { start: 8, end: 10 }]);
  assert.deepEqual(cells.map(({ joined }) => joined), [false, true, false, false]);
});

const label = (anchor, weight = 1, width = 30) => ({ anchor, weight, width });

test('placeLabels centers the labels without leaving the line', () => {
  assert.deepEqual(placeLabels([label(0), label(100), label(200)], 200), [0, 85, 170]);
});

test('placeLabels hides the labels with less weight and keeps the first and the last one', () => {
  assert.deepEqual(placeLabels([label(0, 1), label(50, 1), label(60, 5), label(100, 1)], 100), [0, null, null, 70]);
  assert.deepEqual(placeLabels([label(0, 1), label(95, 1), label(110, 5), label(200, 1)], 200), [0, null, 95, 170]);
});

test('placeLabels keeps the first label when the last one does not fit', () => {
  assert.deepEqual(placeLabels([label(0), label(40)], 40), [0, null]);
  assert.deepEqual(placeLabels([], 40), []);
});
