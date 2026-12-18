import { formatDate, parseDateRange, parseIsoDate } from '@dile/utils/components/datepicker/index.js';

/** Types of filters whose value is a date (`"YYYY-MM-DD"`) or a range (`"YYYY-MM-DD/YYYY-MM-DD"`) */
const DATE_FILTER_TYPES = ['date', 'date_range'];

/** Options of the date filters that only configure the field: the server does not need them */
const FIELD_OPTIONS = [
  'minDate', 'maxDate', 'disableDates', 'firstDayOfWeek', 'locale', 'placeholder', 'message', 'disabled',
  'quickRanges', 'visibleMonths', 'showLabelInChip',
];

export function isDateFilter(filter) {
  return DATE_FILTER_TYPES.includes(filter?.type);
}

/**
 * Text of the value of a date filter, with the dates in the numeric format of the locale.
 * @param {Object} filter
 * @param {string} locale
 * @returns {string} the text, or '' when the value is not valid
 */
export function dateFilterText(filter, locale) {
  if (filter.type === 'date') {
    return formatDate(parseIsoDate(filter.value), locale);
  }
  const range = parseDateRange(filter.value);
  if (!range) {
    return '';
  }
  const start = formatDate(range.start, locale);
  const end = formatDate(range.end, locale);
  return start === end ? start : `${start} – ${end}`;
}

/** Filter as it is sent to the server: the date filters go without the options of their field */
export function filterToRequest(filter) {
  if (!isDateFilter(filter)) {
    return filter;
  }
  return Object.fromEntries(Object.entries(filter).filter(([key]) => !FIELD_OPTIONS.includes(key)));
}
