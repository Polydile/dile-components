/**
 * Date helpers used by dile-calendar, dile-datepicker, dile-datetimepicker and dile-date-range-picker.
 *
 * All the dates are local dates at midnight. They are always created with
 * `setFullYear(year, month, day)`, because `new Date(year, month, day)` reads the years
 * 0-99 as 1900-1999. Days are compared with a numeric key (see dayKey()), never with
 * the time of the Date objects.
 */

import { resolveLanguage } from '@dile/ui/lib/language/language.js';

/** First date the calendar can show: January 1st of year 1 */
export const EARLIEST_DATE = createDate(1, 0, 1);
/** Last day that a Date object can hold in every time zone */
export const LATEST_DATE = createDate(275760, 8, 12);

/**
 * Creates a local date at midnight. Unlike `new Date(year, month, day)`, years 0-99 are kept as they are.
 * Overflowing months and days are carried over, like the Date constructor does.
 * @param {number} year
 * @param {number} month - 0 to 11
 * @param {number} day
 * @returns {Date}
 */
export function createDate(year, month, day) {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  return date;
}

/**
 * @param {*} date
 * @returns {boolean} true for Date objects with a valid time
 */
export function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/**
 * Copy of the date at midnight (local time).
 * @param {Date} date
 * @returns {Date}
 */
export function normalizeDate(date) {
  return createDate(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Numeric key of the day of a date: dates of the same day have the same key and the keys keep the order of the days.
 * @param {Date} date
 * @returns {number}
 */
export function dayKey(date) {
  return date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();
}

/**
 * @param {Date} [a]
 * @param {Date} [b]
 * @returns {boolean} true when both dates are valid and on the same day
 */
export function isSameDay(a, b) {
  return isValidDate(a) && isValidDate(b) && dayKey(a) === dayKey(b);
}

/**
 * @param {number} year
 * @param {number} month - 0 to 11
 * @returns {number}
 */
export function daysInMonth(year, month) {
  return createDate(year, month + 1, 0).getDate();
}

/**
 * @param {Date} date
 * @param {number} days
 * @returns {Date}
 */
export function addDays(date, days) {
  return createDate(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * Moves the date some months, keeping the day when it fits in the new month (January 31 + 1 month → February 28/29).
 * @param {Date} date
 * @param {number} months
 * @returns {Date}
 */
export function addMonths(date, months) {
  const firstDay = createDate(date.getFullYear(), date.getMonth() + months, 1);
  const year = firstDay.getFullYear();
  const month = firstDay.getMonth();
  return createDate(year, month, Math.min(date.getDate(), daysInMonth(year, month)));
}

/**
 * @param {Date} date
 * @param {number} years
 * @returns {Date}
 */
export function addYears(date, years) {
  return addMonths(date, years * 12);
}

/**
 * Copy of the date with another month and year, keeping the day when it fits in the month.
 * @param {Date} date
 * @param {number} year
 * @param {number} month - 0 to 11
 * @returns {Date}
 */
export function setMonthYear(date, year, month) {
  return createDate(year, month, Math.min(date.getDate(), daysInMonth(year, month)));
}

/**
 * The day of the date, moved inside the limits when it is out of them.
 * @param {Date} date
 * @param {Date} [min]
 * @param {Date} [max]
 * @returns {Date}
 */
export function clampDate(date, min, max) {
  if (isValidDate(min) && dayKey(date) < dayKey(min)) {
    return normalizeDate(min);
  }
  if (isValidDate(max) && dayKey(date) > dayKey(max)) {
    return normalizeDate(max);
  }
  return normalizeDate(date);
}

/**
 * First day of the week of the date.
 * @param {Date} date
 * @param {number} [firstDayOfWeek] - 0 (Sunday) to 6 (Saturday)
 * @returns {Date}
 */
export function startOfWeek(date, firstDayOfWeek = 0) {
  const offset = (date.getDay() - normalizeWeekday(firstDayOfWeek) + 7) % 7;
  return addDays(date, -offset);
}

/**
 * Last day of the week of the date.
 * @param {Date} date
 * @param {number} [firstDayOfWeek] - 0 (Sunday) to 6 (Saturday)
 * @returns {Date}
 */
export function endOfWeek(date, firstDayOfWeek = 0) {
  return addDays(startOfWeek(date, firstDayOfWeek), 6);
}

function normalizeWeekday(day) {
  const value = Math.trunc(Number(day));
  return Number.isFinite(value) ? ((value % 7) + 7) % 7 : 0;
}

/**
 * Days shown for a month: always 6 weeks of 7 days, starting on firstDayOfWeek.
 * @param {Date} monthDate - any day of the month
 * @param {number} [firstDayOfWeek] - 0 (Sunday) to 6 (Saturday)
 * @returns {Date[][]} weeks of days
 */
export function createMonthGrid(monthDate, firstDayOfWeek = 0) {
  const firstDay = createDate(monthDate.getFullYear(), monthDate.getMonth(), 1);
  let day = startOfWeek(firstDay, firstDayOfWeek);
  const weeks = [];
  for (let week = 0; week < 6; week++) {
    const days = [];
    for (let weekday = 0; weekday < 7; weekday++) {
      days.push(day);
      day = addDays(day, 1);
    }
    weeks.push(days);
  }
  return weeks;
}

/**
 * The two dates in order (the earliest first).
 * @param {Date} a
 * @param {Date} b
 * @returns {[Date, Date]}
 */
export function orderDates(a, b) {
  return dayKey(a) <= dayKey(b) ? [a, b] : [b, a];
}

/**
 * @param {Date} date
 * @param {Date} start
 * @param {Date} end
 * @returns {boolean} true when the day is between start and end, both included (in any order)
 */
export function isDayInRange(date, start, end) {
  if (!isValidDate(date) || !isValidDate(start) || !isValidDate(end)) {
    return false;
  }
  const [from, to] = orderDates(start, end);
  const key = dayKey(date);
  return key >= dayKey(from) && key <= dayKey(to);
}

/**
 * Searches the nearest day for which isEnabled() returns true, starting on the date itself.
 * @param {Date} date
 * @param {(date: Date) => boolean} isEnabled
 * @param {{ mode?: 'both'|'future'|'past', min?: Date, max?: Date, maxSteps?: number }} [options]
 *   `min` / `max` limit the search, `maxSteps` is the number of days checked in each direction (750 by default)
 * @returns {Date|undefined} the date found, or undefined when there is none
 */
export function findEnabledDate(date, isEnabled, { mode = 'both', min, max, maxSteps = 750 } = {}) {
  const start = clampDate(date, min, max);
  if (isEnabled(start)) {
    return start;
  }
  const minKey = isValidDate(min) ? dayKey(min) : -Infinity;
  const maxKey = isValidDate(max) ? dayKey(max) : Infinity;
  for (let step = 1; step <= maxSteps; step++) {
    if (mode !== 'past') {
      const next = addDays(start, step);
      if (dayKey(next) <= maxKey && isEnabled(next)) {
        return next;
      }
    }
    if (mode !== 'future') {
      const previous = addDays(start, -step);
      if (dayKey(previous) >= minKey && isEnabled(previous)) {
        return previous;
      }
    }
  }
  return undefined;
}

const formatterCache = new Map();

/**
 * Cached Intl.DateTimeFormat. Invalid locales fall back to the default locale of the browser.
 * Dates always use the Gregorian calendar and latin digits.
 * @param {string} [locale]
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {Intl.DateTimeFormat}
 */
export function dateFormatter(locale, options) {
  const key = `${locale || ''}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    const fullOptions = { calendar: 'gregory', numberingSystem: 'latn', ...options };
    try {
      formatter = new Intl.DateTimeFormat(locale || undefined, fullOptions);
    } catch (e) {
      formatter = new Intl.DateTimeFormat(undefined, fullOptions);
    }
    formatterCache.set(key, formatter);
  }
  return formatter;
}

// Removes the invisible direction marks and replaces the special spaces that Intl adds in some locales.
function cleanIntlText(text) {
  return text.replace(/[‎‏؜]/g, '').replace(/[  ]/g, ' ');
}

/**
 * Formats the date with Intl and the given options, cleaning the invisible characters.
 * @param {Date} date
 * @param {string} [locale]
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {string}
 */
export function formatWithIntl(date, locale, options) {
  if (!isValidDate(date)) {
    return '';
  }
  return cleanIntlText(dateFormatter(locale, options).format(date));
}

const NUMERIC_DATE_OPTIONS = { year: 'numeric', month: '2-digit', day: '2-digit' };

/**
 * Writes the date in the numeric format of the locale, with 2-digit days and months and 4-digit years
 * ("15/01/2024" in es-ES, "01/15/2024" in en-US, "2024/01/15" in ja-JP). Years under 1000 are padded with zeros
 * ("15/01/0850"), so the text can be read back with parseDate().
 * @param {Date} date
 * @param {string} [locale]
 * @returns {string} the formatted date, or '' for invalid dates
 */
export function formatDate(date, locale) {
  if (!isValidDate(date)) {
    return '';
  }
  return dateFormatter(locale, NUMERIC_DATE_OPTIONS)
    .formatToParts(date)
    .map(({ type, value }) => {
      if (type === 'year' && /^\d{1,3}$/.test(value)) {
        return value.padStart(4, '0');
      }
      return cleanIntlText(value);
    })
    .join('');
}

const dateOrderCache = new Map();

/**
 * Order of the day, month and year in the numeric dates of the locale.
 * @param {string} [locale]
 * @returns {Array<'day'|'month'|'year'>} e.g. ['day', 'month', 'year'] for es-ES
 */
export function getDateOrder(locale) {
  const key = locale || '';
  let order = dateOrderCache.get(key);
  if (!order) {
    order = dateFormatter(locale, NUMERIC_DATE_OPTIONS)
      .formatToParts(createDate(2012, 11, 20))
      .map(part => part.type)
      .filter(type => type === 'day' || type === 'month' || type === 'year');
    if (order.length !== 3) {
      order = ['day', 'month', 'year'];
    }
    dateOrderCache.set(key, order);
  }
  return order;
}

/**
 * Reads a date written with numbers in the order of the locale ("15/01/2024", "15.1.24", "2024. 01. 15.").
 * The parts may be separated by any characters but letters and digits.
 * Years with 1 or 2 digits are read as 2000-2049 (under 50) or 1950-1999 (50 and over).
 * Years with 3 or 4 digits are read as they are ("0850" is year 850).
 * @param {string} text
 * @param {string} [locale]
 * @returns {Date|undefined} the date, or undefined when the text is not a date that exists
 */
export function parseDate(text, locale) {
  if (text === undefined || text === null) {
    return undefined;
  }
  const match = /^(\d{1,4})[^\p{L}\p{N}]+(\d{1,4})[^\p{L}\p{N}]+(\d{1,4})[^\p{L}\p{N}]*$/u.exec(String(text).trim());
  if (!match) {
    return undefined;
  }
  const order = getDateOrder(locale);
  const parts = {};
  order.forEach((type, index) => {
    parts[type] = match[index + 1];
  });
  if (parts.day.length > 2 || parts.month.length > 2) {
    return undefined;
  }
  let year = Number(parts.year);
  if (parts.year.length <= 2) {
    year += year < 50 ? 2000 : 1900;
  }
  return validDate(year, Number(parts.month), Number(parts.day));
}

function validDate(year, month, day) {
  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return undefined;
  }
  const date = createDate(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : undefined;
}

/**
 * Reads the date part of "YYYY-MM-DD" strings (an optional time after a space or a "T" is ignored) as a local date.
 * @param {string} value
 * @returns {Date|undefined|null} the date, undefined when the date doesn't exist, or null when the text has another format
 */
export function parseIsoDate(value) {
  const match = /^(\d{1,6})-(\d{1,2})-(\d{1,2})(?:[ T].*)?$/.exec(String(value ?? '').trim());
  if (!match) {
    return null;
  }
  const [year, month, day] = match.slice(1).map(Number);
  return validDate(year, month, day);
}

/**
 * "YYYY-MM-DD" text of a date.
 * @param {Date} date
 * @returns {string}
 */
export function toIsoDate(date) {
  const pad = (value, length) => String(value).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/**
 * Names of the months, from January.
 * @param {string} [locale]
 * @param {'long'|'short'|'narrow'} [style]
 * @returns {string[]}
 */
export function getMonthNames(locale, style = 'long') {
  const names = [];
  for (let month = 0; month < 12; month++) {
    names.push(formatWithIntl(createDate(2019, month, 1), locale, { month: style }));
  }
  return names;
}

/**
 * Names of the days of the week, starting on firstDayOfWeek.
 * @param {string} [locale]
 * @param {'long'|'short'|'narrow'} [style]
 * @param {number} [firstDayOfWeek] - 0 (Sunday) to 6 (Saturday)
 * @returns {string[]}
 */
export function getWeekdayNames(locale, style = 'long', firstDayOfWeek = 0) {
  const names = [];
  // April 7th, 2019 was a Sunday
  const first = normalizeWeekday(firstDayOfWeek);
  for (let i = 0; i < 7; i++) {
    names.push(formatWithIntl(createDate(2019, 3, 7 + first + i), locale, { weekday: style }));
  }
  return names;
}

/**
 * Locale of the dates of the calendar and the datepickers. The first one found wins:
 * the given locale, the language of the element (the closest `lang` attribute or DileForm
 * with a `language`, crossing shadow roots, then `setDefaultLanguage()` of `@dile/ui`,
 * then the `lang` of the document), or 'en-GB'.
 * The same resolution as the texts of the components, so dates and texts share the language.
 * @param {string} [locale]
 * @param {Node} [element] - Without it, only the default language and the document are read.
 * @returns {string}
 */
export function resolveDateLocale(locale, element) {
  return resolveLanguage(element, locale, 'en-GB');
}

/**
 * Converts the minDate / maxDate values of the datepickers to a Date.
 * Accepts Date objects and strings: "YYYY-MM-DD" is read as a local date.
 * @param {Date|string} value
 * @returns {Date|undefined}
 */
export function toCalendarDate(value) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value;
  }
  const isoDate = parseIsoDate(value);
  if (isoDate !== null) {
    return isoDate;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
