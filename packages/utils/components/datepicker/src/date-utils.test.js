import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDate,
  dayKey,
  isSameDay,
  addDays,
  addMonths,
  addYears,
  setMonthYear,
  clampDate,
  startOfWeek,
  endOfWeek,
  createMonthGrid,
  isDayInRange,
  orderDates,
  findEnabledDate,
  formatDate,
  parseDate,
  parseIsoDate,
  toIsoDate,
  getDateOrder,
  getMonthNames,
  getWeekdayNames,
  EARLIEST_DATE,
  LATEST_DATE,
} from './date-utils.js';

const ymd = (date) => date && [date.getFullYear(), date.getMonth() + 1, date.getDate()];

test('createDate keeps the years 0-99', () => {
  assert.deepEqual(ymd(createDate(1, 0, 1)), [1, 1, 1]);
  assert.deepEqual(ymd(createDate(24, 1, 29)), [24, 2, 29]);
  assert.equal(createDate(24, 1, 29).getHours(), 0);
  assert.deepEqual(ymd(EARLIEST_DATE), [1, 1, 1]);
  assert.equal(Number.isNaN(LATEST_DATE.getTime()), false);
});

test('dayKey orders days and ignores the time', () => {
  const morning = new Date(2024, 0, 15, 8);
  const night = new Date(2024, 0, 15, 23, 59);
  assert.equal(dayKey(morning), dayKey(night));
  assert.ok(dayKey(createDate(99, 11, 31)) < dayKey(createDate(100, 0, 1)));
  assert.ok(dayKey(createDate(2024, 0, 31)) < dayKey(createDate(2024, 1, 1)));
  assert.equal(isSameDay(morning, night), true);
  assert.equal(isSameDay(morning, undefined), false);
});

test('addDays, addMonths and addYears work with any year', () => {
  assert.deepEqual(ymd(addDays(createDate(50, 11, 31), 1)), [51, 1, 1]);
  assert.deepEqual(ymd(addDays(createDate(2024, 2, 1), -1)), [2024, 2, 29]);
  assert.deepEqual(ymd(addMonths(createDate(2024, 0, 31), 1)), [2024, 2, 29]);
  assert.deepEqual(ymd(addMonths(createDate(2023, 0, 31), 1)), [2023, 2, 28]);
  assert.deepEqual(ymd(addMonths(createDate(2024, 0, 15), -1)), [2023, 12, 15]);
  assert.deepEqual(ymd(addMonths(createDate(5, 0, 31), 1)), [5, 2, 28]);
  assert.deepEqual(ymd(addYears(createDate(2024, 1, 29), 1)), [2025, 2, 28]);
  assert.deepEqual(ymd(setMonthYear(createDate(2024, 0, 31), 2024, 3)), [2024, 4, 30]);
});

test('clampDate moves the day inside the limits', () => {
  const min = createDate(2024, 0, 10);
  const max = createDate(2024, 0, 20);
  assert.deepEqual(ymd(clampDate(createDate(2024, 0, 5), min, max)), [2024, 1, 10]);
  assert.deepEqual(ymd(clampDate(createDate(2024, 0, 25), min, max)), [2024, 1, 20]);
  assert.deepEqual(ymd(clampDate(new Date(2024, 0, 15, 10), min, max)), [2024, 1, 15]);
  assert.deepEqual(ymd(clampDate(createDate(2024, 0, 15))), [2024, 1, 15]);
});

test('startOfWeek and endOfWeek follow firstDayOfWeek', () => {
  const wednesday = createDate(2024, 0, 17);
  assert.deepEqual(ymd(startOfWeek(wednesday, 0)), [2024, 1, 14]);
  assert.deepEqual(ymd(endOfWeek(wednesday, 0)), [2024, 1, 20]);
  assert.deepEqual(ymd(startOfWeek(wednesday, 1)), [2024, 1, 15]);
  assert.deepEqual(ymd(endOfWeek(wednesday, 1)), [2024, 1, 21]);
});

test('createMonthGrid returns 6 weeks of 7 days starting on firstDayOfWeek', () => {
  const grid = createMonthGrid(createDate(2024, 1, 10), 1);
  assert.equal(grid.length, 6);
  grid.forEach(week => assert.equal(week.length, 7));
  assert.deepEqual(ymd(grid[0][0]), [2024, 1, 29]);
  assert.equal(grid[0][0].getDay(), 1);
  assert.deepEqual(ymd(grid[0][3]), [2024, 2, 1]);
  const old = createMonthGrid(createDate(1850, 11, 1), 0);
  assert.equal(old.flat().filter(day => day.getMonth() === 11 && day.getFullYear() === 1850).length, 31);
});

test('isDayInRange and orderDates accept the limits in any order', () => {
  const start = createDate(2024, 2, 3);
  const end = createDate(2024, 2, 10);
  assert.equal(isDayInRange(createDate(2024, 2, 3), start, end), true);
  assert.equal(isDayInRange(createDate(2024, 2, 10), end, start), true);
  assert.equal(isDayInRange(createDate(2024, 2, 11), start, end), false);
  assert.equal(isDayInRange(createDate(2024, 2, 5), start, undefined), false);
  assert.deepEqual(orderDates(end, start), [start, end]);
});

test('findEnabledDate searches the nearest enabled day within the limits', () => {
  const noWeekends = date => date.getDay() !== 0 && date.getDay() !== 6;
  const saturday = createDate(2024, 0, 13);
  assert.deepEqual(ymd(findEnabledDate(saturday, noWeekends)), [2024, 1, 12]);
  assert.deepEqual(ymd(findEnabledDate(saturday, noWeekends, { mode: 'future' })), [2024, 1, 15]);
  assert.deepEqual(ymd(findEnabledDate(saturday, noWeekends, { mode: 'past' })), [2024, 1, 12]);
  assert.deepEqual(ymd(findEnabledDate(createDate(2024, 0, 1), () => true, { min: createDate(2024, 0, 10) })), [2024, 1, 10]);
  assert.deepEqual(ymd(findEnabledDate(createDate(2024, 0, 30), () => true, { max: createDate(2024, 0, 20) })), [2024, 1, 20]);
  assert.equal(findEnabledDate(saturday, () => false, { maxSteps: 10 }), undefined);
});

test('formatDate writes 2-digit days and months and 4-digit years in the order of the locale', () => {
  const date = createDate(2024, 0, 5);
  assert.equal(formatDate(date, 'es-ES'), '05/01/2024');
  assert.equal(formatDate(date, 'en-GB'), '05/01/2024');
  assert.equal(formatDate(date, 'en-US'), '01/05/2024');
  assert.equal(formatDate(date, 'de-DE'), '05.01.2024');
  assert.equal(formatDate(date, 'nl-NL'), '05-01-2024');
  assert.equal(formatDate(createDate(850, 2, 15), 'es-ES'), '15/03/0850');
  assert.equal(formatDate(createDate(24, 2, 15), 'es-ES'), '15/03/0024');
  assert.equal(formatDate(new Date('nope'), 'es-ES'), '');
  assert.equal(formatDate(date, 'th-TH').includes('2024'), true);
});

test('getDateOrder reads the order of the parts from Intl', () => {
  assert.deepEqual(getDateOrder('es-ES'), ['day', 'month', 'year']);
  assert.deepEqual(getDateOrder('en-US'), ['month', 'day', 'year']);
  assert.deepEqual(getDateOrder('ja-JP'), ['year', 'month', 'day']);
  assert.deepEqual(getDateOrder('not a locale!'), getDateOrder());
});

test('parseDate reads numeric dates in the order of the locale', () => {
  assert.deepEqual(ymd(parseDate('15/01/2024', 'es-ES')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate('5/3/2024', 'es-ES')), [2024, 3, 5]);
  assert.deepEqual(ymd(parseDate(' 5-3-2024 ', 'es-ES')), [2024, 3, 5]);
  assert.deepEqual(ymd(parseDate('01/15/2024', 'en-US')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate('15.01.2024', 'de-DE')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate('2024/01/15', 'ja-JP')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate('2024. 01. 15.', 'hu-HU')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate(formatDate(createDate(1850, 11, 15), 'es-ES'), 'es-ES')), [1850, 12, 15]);
});

test('parseDate keeps the rule of the 2-digit years and reads longer years as they are', () => {
  assert.deepEqual(ymd(parseDate('15/01/24', 'es-ES')), [2024, 1, 15]);
  assert.deepEqual(ymd(parseDate('15/01/49', 'es-ES')), [2049, 1, 15]);
  assert.deepEqual(ymd(parseDate('15/01/50', 'es-ES')), [1950, 1, 15]);
  assert.deepEqual(ymd(parseDate('15/01/99', 'es-ES')), [1999, 1, 15]);
  assert.deepEqual(ymd(parseDate('15/01/0024', 'es-ES')), [24, 1, 15]);
  assert.deepEqual(ymd(parseDate('15/01/850', 'es-ES')), [850, 1, 15]);
});

test('parseDate rejects texts that are not existing dates', () => {
  assert.equal(parseDate('31/02/2024', 'es-ES'), undefined);
  assert.equal(parseDate('15/13/2024', 'es-ES'), undefined);
  assert.equal(parseDate('00/01/2024', 'es-ES'), undefined);
  assert.equal(parseDate('15/01/0000', 'es-ES'), undefined);
  assert.equal(parseDate('not a date', 'es-ES'), undefined);
  assert.equal(parseDate('15 de enero de 2024', 'es-ES'), undefined);
  assert.equal(parseDate('15/01', 'es-ES'), undefined);
  assert.equal(parseDate('', 'es-ES'), undefined);
  assert.equal(parseDate(undefined, 'es-ES'), undefined);
});

test('parseIsoDate reads YYYY-MM-DD dates and ignores the time', () => {
  assert.deepEqual(ymd(parseIsoDate('2024-02-29')), [2024, 2, 29]);
  assert.deepEqual(ymd(parseIsoDate('2024-03-15 10:30:00')), [2024, 3, 15]);
  assert.deepEqual(ymd(parseIsoDate('0050-03-15')), [50, 3, 15]);
  assert.equal(parseIsoDate('2023-02-29'), undefined);
  assert.equal(parseIsoDate('15/01/2024'), null);
  assert.equal(toIsoDate(createDate(50, 2, 5)), '0050-03-05');
});

test('getMonthNames and getWeekdayNames use Intl', () => {
  assert.equal(getMonthNames('es-ES')[10], 'noviembre');
  assert.equal(getMonthNames('en-GB')[0], 'January');
  assert.deepEqual(getWeekdayNames('en-GB', 'long', 1).slice(0, 2), ['Monday', 'Tuesday']);
  assert.equal(getWeekdayNames('en-GB', 'short', 0)[0], 'Sun');
  assert.equal(getWeekdayNames('en-GB', 'narrow', 6)[0], 'S');
});
