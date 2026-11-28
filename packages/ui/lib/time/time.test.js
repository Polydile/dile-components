import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTime, formatTime, formatTime12, checkTimeRange, fromSeconds, toSeconds } from './time.js';

const t = (hours, minutes = 0, seconds = 0) => ({ hours, minutes, seconds });

test('parseTime reads times with separators', () => {
  assert.deepEqual(parseTime('09:30'), t(9, 30));
  assert.deepEqual(parseTime('9:5'), t(9, 5));
  assert.deepEqual(parseTime('9.30'), t(9, 30));
  assert.deepEqual(parseTime('9h30'), t(9, 30));
  assert.deepEqual(parseTime('21h'), t(21));
  assert.deepEqual(parseTime('10:30:45'), t(10, 30, 45));
  assert.deepEqual(parseTime(' 7 15 '), t(7, 15));
});

test('parseTime reads digits without separators', () => {
  assert.deepEqual(parseTime('9'), t(9));
  assert.deepEqual(parseTime('930'), t(9, 30));
  assert.deepEqual(parseTime('0930'), t(9, 30));
  assert.deepEqual(parseTime('2359'), t(23, 59));
  assert.deepEqual(parseTime('93015'), t(9, 30, 15));
  assert.deepEqual(parseTime('093015'), t(9, 30, 15));
});

test('parseTime reads the AM/PM notation', () => {
  assert.deepEqual(parseTime('9:30 pm'), t(21, 30));
  assert.deepEqual(parseTime('9pm'), t(21));
  assert.deepEqual(parseTime('12:00 AM'), t(0));
  assert.deepEqual(parseTime('12:15 p.m.'), t(12, 15));
  assert.deepEqual(parseTime('7a'), t(7));
  assert.deepEqual(parseTime('7:30 de la tarde', { pmLabel: 'de la tarde' }), t(19, 30));
});

test('parseTime rejects invalid times', () => {
  for (const value of ['', '   ', 'abc', '24:00', '12:60', '10:30:60', '13 pm', '0 am', '1234567', '9:30 xx']) {
    assert.equal(parseTime(value), undefined, value);
  }
});

test('formatTime and formatTime12', () => {
  assert.equal(formatTime(t(9, 5)), '09:05');
  assert.equal(formatTime(t(9, 5, 7), true), '09:05:07');
  assert.equal(formatTime12(t(0, 15)), '12:15 AM');
  assert.equal(formatTime12(t(13, 0, 30), true), '01:00:30 PM');
  assert.equal(formatTime12(t(12, 0), false, { amLabel: 'a. m.', pmLabel: 'p. m.' }), '12:00 p. m.');
});

test('checkTimeRange with normal and overnight ranges', () => {
  assert.equal(checkTimeRange(t(10), t(9), t(18)), true);
  assert.equal(checkTimeRange(t(8, 59), t(9), t(18)), 'beforeMin');
  assert.equal(checkTimeRange(t(18, 1), t(9), t(18)), 'afterMax');
  assert.equal(checkTimeRange(t(8), undefined, t(9)), true);
  assert.equal(checkTimeRange(t(23), t(22), t(2)), true);
  assert.equal(checkTimeRange(t(1), t(22), t(2)), true);
  assert.equal(checkTimeRange(t(12), t(22), t(2)), 'outOfRange');
});

test('toSeconds and fromSeconds', () => {
  assert.equal(toSeconds(t(1, 2, 3)), 3723);
  assert.deepEqual(fromSeconds(3723), t(1, 2, 3));
  assert.deepEqual(fromSeconds(-60), t(23, 59));
});
