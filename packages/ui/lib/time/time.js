/**
 * Framework-agnostic helpers to parse, format and check times of day.
 * A time is represented as { hours, minutes, seconds } in 24-hour notation.
 */

const SECONDS_PER_DAY = 24 * 60 * 60;

export const pad = (n) => String(n).padStart(2, '0');

const MERIDIEM_REGEX = /\s*(a\.?\s?m\.?|p\.?\s?m\.?|a|p)$/i;

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Removes the AM/PM mark at the end of the text.
 * Besides "am", "a.m.", "a", "pm", "p.m." and "p", accepts the given custom labels.
 * @returns {{ text: string, meridiem: 'am'|'pm'|undefined }}
 */
function extractMeridiem(text, { amLabel, pmLabel } = {}) {
  const custom = [[amLabel, 'am'], [pmLabel, 'pm']];
  for (const [label, meridiem] of custom) {
    if (label) {
      const regex = new RegExp(`\\s*${escapeRegex(label.trim())}$`, 'i');
      if (regex.test(text)) {
        return { text: text.replace(regex, ''), meridiem };
      }
    }
  }
  const match = MERIDIEM_REGEX.exec(text);
  if (match) {
    return { text: text.slice(0, match.index), meridiem: match[1][0].toLowerCase() === 'a' ? 'am' : 'pm' };
  }
  return { text, meridiem: undefined };
}

/**
 * Splits a run of digits without separators: "9" → 9, "930" → 9:30, "0930" → 09:30, "93015" → 9:30:15.
 */
function splitDigits(digits) {
  switch (digits.length) {
    case 1:
    case 2:
      return [digits];
    case 3:
      return [digits.slice(0, 1), digits.slice(1)];
    case 4:
      return [digits.slice(0, 2), digits.slice(2)];
    case 5:
      return [digits.slice(0, 1), digits.slice(1, 3), digits.slice(3)];
    case 6:
      return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)];
    default:
      return null;
  }
}

/**
 * Parses a time written by the user.
 * Accepts "09:30", "9:30:15", "9.30", "9h30", "21h", "930", "0930", "9", "9:30 pm", "9pm"...
 * @param {string} text
 * @param {{ amLabel?: string, pmLabel?: string }} [options] custom AM/PM marks accepted besides the standard ones
 * @returns {{ hours: number, minutes: number, seconds: number }|undefined} undefined when it is not a valid time
 */
export function parseTime(text, options) {
  let source = String(text ?? '').trim();
  if (!source) {
    return undefined;
  }
  const { text: withoutMeridiem, meridiem } = extractMeridiem(source, options);
  source = withoutMeridiem.trim().replace(/[\s:.h]+$/i, '');
  if (!source) {
    return undefined;
  }
  let parts;
  if (/^\d+$/.test(source)) {
    parts = splitDigits(source);
  } else if (/^\d{1,2}(?:\s*[:.h\s]\s*\d{1,2}){1,2}$/i.test(source)) {
    parts = source.split(/\s*[:.h\s]\s*/i);
  }
  if (!parts) {
    return undefined;
  }
  let [hours, minutes = 0, seconds = 0] = parts.map(Number);
  if (minutes > 59 || seconds > 59) {
    return undefined;
  }
  if (meridiem) {
    if (hours < 1 || hours > 12) {
      return undefined;
    }
    hours = (hours % 12) + (meridiem === 'pm' ? 12 : 0);
  } else if (hours > 23) {
    return undefined;
  }
  return { hours, minutes, seconds };
}

/**
 * Formats a time in 24-hour notation: "HH:mm" or "HH:mm:ss".
 */
export function formatTime(time, showSeconds = false) {
  const base = `${pad(time.hours)}:${pad(time.minutes)}`;
  return showSeconds ? `${base}:${pad(time.seconds)}` : base;
}

/**
 * Formats a time in 12-hour notation: "hh:mm AM" or "hh:mm:ss PM".
 */
export function formatTime12(time, showSeconds = false, { amLabel = 'AM', pmLabel = 'PM' } = {}) {
  const hours = time.hours % 12 === 0 ? 12 : time.hours % 12;
  const base = formatTime({ ...time, hours }, showSeconds);
  return `${base} ${time.hours < 12 ? amLabel : pmLabel}`;
}

export function toSeconds(time) {
  return time.hours * 3600 + time.minutes * 60 + time.seconds;
}

export function fromSeconds(totalSeconds) {
  const value = ((Math.round(totalSeconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  return {
    hours: Math.floor(value / 3600),
    minutes: Math.floor((value % 3600) / 60),
    seconds: value % 60,
  };
}

/**
 * Checks if a time is inside the [min, max] range. Both limits are optional.
 * When min is later than max the range goes through midnight (e.g. 22:00 to 02:00).
 * @param {object} time
 * @param {object} [min]
 * @param {object} [max]
 * @returns {true|'beforeMin'|'afterMax'|'outOfRange'}
 */
export function checkTimeRange(time, min, max) {
  const value = toSeconds(time);
  const minValue = min ? toSeconds(min) : undefined;
  const maxValue = max ? toSeconds(max) : undefined;
  if (minValue !== undefined && maxValue !== undefined && minValue > maxValue) {
    return value >= minValue || value <= maxValue ? true : 'outOfRange';
  }
  if (minValue !== undefined && value < minValue) {
    return 'beforeMin';
  }
  if (maxValue !== undefined && value > maxValue) {
    return 'afterMax';
  }
  return true;
}

/**
 * Normalizes a step for minutes or seconds to an integer between 1 and 59.
 */
export function validStep(step) {
  const value = Math.round(Number(step));
  return value >= 1 && value <= 59 ? value : 1;
}

/**
 * Values from 0 to max with the given step.
 */
export function stepValues(max, step) {
  const values = [];
  for (let value = 0; value <= max; value += step) {
    values.push(value);
  }
  return values;
}
