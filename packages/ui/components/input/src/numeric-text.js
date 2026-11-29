/**
 * Helpers shared by the numeric inputs (dile-input-money, dile-input-integer,
 * dile-input-percentage and dile-input-number) to read the typed text as a number
 * without changing text that is not a number.
 */

/**
 * Reads a text as a number, accepting "." and the given decimal separator as decimal mark.
 * Grouping separators (thousands) are not accepted.
 *
 * @param {*} text the text to read
 * @param {object} [options]
 * @param {string} [options.decimalSeparator='.'] decimal separator accepted besides "."
 * @param {boolean} [options.integer=false] accept only integers
 * @returns {{canonical: string, fractionDigits: number} | null} the number with "." as decimal
 *   separator (without "+" nor leading zeros), or null when the text can't be read as a number
 */
export function parseNumericText(text, { decimalSeparator = '.', integer = false } = {}) {
  if (text === null || text === undefined) {
    return null;
  }
  const trimmed = String(text).trim();
  const separators = integer ? '' : escapeForCharClass(['.', decimalSeparator || '.'].join(''));
  const pattern = integer
    ? /^([+-]?)(\d+)$/
    : new RegExp(`^([+-]?)(\\d*)(?:[${separators}](\\d*))?$`);
  const match = trimmed.match(pattern);
  if (!match) {
    return null;
  }
  const [, sign, intDigits = '', fraction = ''] = match;
  if (intDigits.length === 0 && fraction.length === 0) {
    return null;
  }
  const intPart = intDigits.replace(/^0+(?=\d)/, '') || '0';
  const isZero = /^0*$/.test(intPart + fraction);
  const canonical = `${sign === '-' && !isZero ? '-' : ''}${intPart}${fraction ? `.${fraction}` : ''}`;
  return { canonical, fractionDigits: fraction.length };
}

function escapeForCharClass(chars) {
  return chars.replace(/[\\\]^-]/g, '\\$&');
}

export const NUMERIC_FIELD_MESSAGES = {
  en: {
    number: 'Enter a number.',
    integer: 'Enter a whole number.',
    money: 'Enter a valid amount.',
    moneyDecimals: 'Enter an amount with up to {decimals} decimals.',
  },
  es: {
    number: 'Introduce un número.',
    integer: 'Introduce un número entero.',
    money: 'Introduce un importe válido.',
    moneyDecimals: 'Introduce un importe con {decimals} decimales como máximo.',
  },
};

/**
 * Message of a numeric field in the language of the field (closest [lang]) or the document.
 * Same criterion as the required message of DileNativeValidity.
 */
export function numericFieldMessage(element, key, params = {}) {
  const lang = element.closest?.('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en';
  const messages = NUMERIC_FIELD_MESSAGES[lang.slice(0, 2).toLowerCase()] || NUMERIC_FIELD_MESSAGES.en;
  const message = messages[key] ?? NUMERIC_FIELD_MESSAGES.en[key];
  return message.replace(/\{(\w+)\}/g, (all, name) => (name in params ? String(params[name]) : all));
}

/** True when the value has no content */
export function isBlankNumericValue(value) {
  return value === null || value === undefined || String(value).trim() === '';
}
