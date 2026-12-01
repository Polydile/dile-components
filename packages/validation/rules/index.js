/**
 * Built-in rules of @dile/validation.
 *
 * A rule is an object:
 * - `validate(value, params, context)`: returns `true` when the value is valid, `false` when it is not,
 *   or a string with a custom error message. It may return a Promise.
 * - `implicit` (optional): `true` for rules that also run on empty values (required, accepted...).
 *   The rest are skipped when the value is empty: emptiness is the job of `required`.
 * - `params` (optional): names of the parameters, used as message placeholders (`{min}`).
 * - `rawParams` (optional): in the string syntax, the text after ":" is one parameter (no comma split).
 * - `messageKey(value, params, context)` (optional): alternative message key for a value (e.g. arrays,
 *   or one key per reason of the error).
 * - `message` (optional): default message for custom rules, a string, an object by language
 *   or a function `(params, context) => string`.
 * - `displayParams(params)` (optional): parameters as shown in the messages (e.g. `2 MB` for `2097152`).
 * - `messageVars(params, context)` (optional): extra placeholders for the message, or overrides
 *   (e.g. the label of another field).
 */

import { fileRules } from './files.js';

/** Number of a value: numbers as they are, trimmed numeric strings converted. NaN otherwise. */
export function toNumber(value) {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    return Number(value.trim());
  }
  return NaN;
}

function lengthOf(value) {
  if (Array.isArray(value)) {
    return value.length;
  }
  return [...String(value)].length;
}

/**
 * Rule that compares the value with a number or, like Laravel, with another field (`gt:0`, `gt:start`).
 * A parameter that is a number is the limit; any other text is the name of a field. When that
 * field has no number, the rule passes (its own rules say whether it is valid).
 */
function comparisonRule(compare) {
  const isNumberParam = (param) => Number.isFinite(toNumber(param));
  return {
    params: ['value'],
    messageVars: ([param], context) => (isNumberParam(param) ? {} : { value: context.labelOf(param) }),
    validate(value, [param], context) {
      const limit = isNumberParam(param) ? toNumber(param) : toNumber(context.valueOf(param));
      if (!Number.isFinite(limit)) {
        return true;
      }
      const number = toNumber(value);
      return Number.isFinite(number) && compare(number, limit);
    },
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DECIMAL = /^[+-]?\d*\.?(\d*)$/;
const ACCEPTED =[true, 'true', 1, '1', 'yes', 'on'];

function toRegExp(pattern) {
  if (pattern instanceof RegExp) {
    return pattern;
  }
  // Like the HTML pattern attribute: a string must match the whole value
  return new RegExp(`^(?:${pattern})$`);
}

export const builtInRules = {
  required: {
    implicit: true,
    validate: (value, params, context) => !context.isEmpty(value),
  },

  requiredIf: {
    implicit: true,
    params: ['other'],
    validate(value, [other, ...expected], context) {
      const otherValue = context.valueOf(other);
      const matches = expected.length
        ? expected.map(String).includes(String(otherValue))
        : !context.isEmpty(otherValue);
      return matches ? !context.isEmpty(value) : true;
    },
  },

  accepted: {
    implicit: true,
    validate: (value) => ACCEPTED.includes(typeof value === 'string' ? value.toLowerCase() : value),
  },

  email: {
    validate: (value) => EMAIL.test(String(value).trim()),
  },

  url: {
    validate(value) {
      try {
        const url = new URL(String(value).trim());
        return url.protocol === 'http:' || url.protocol === 'https:';
      } catch (e) {
        return false;
      }
    },
  },

  numeric: {
    validate: (value) => Number.isFinite(toNumber(value)),
  },

  integer: {
    validate: (value) => Number.isInteger(toNumber(value)),
  },

  // Like Laravel's `decimal`: a number with a decimal point and between `min` and `max`
  // decimal places (`decimal:2` requires exactly 2). Laravel also accepts `12.` and `.5`.
  decimal: {
    params: ['min', 'max'],
    messageKey: (value, [min, max = min]) => (Number(min) === Number(max) ? 'decimal.exact' : 'decimal'),
    displayParams: ([min, max = min]) => [min, max],
    validate(value, [min, max = min]) {
      const text = String(value).trim();
      const match = text.match(DECIMAL);
      if (!match || !Number.isFinite(toNumber(text))) {
        return false;
      }
      const decimals = match[1].length;
      return decimals >= toNumber(min) && decimals <= toNumber(max);
    },
  },

  min: {
    params: ['min'],
    validate: (value, [min]) => toNumber(value) >= toNumber(min),
  },

  max: {
    params: ['max'],
    validate: (value, [max]) => toNumber(value) <= toNumber(max),
  },

  between: {
    params: ['min', 'max'],
    validate(value, [min, max]) {
      const number = toNumber(value);
      return number >= toNumber(min) && number <= toNumber(max);
    },
  },

  gt: comparisonRule((value, limit) => value > limit),
  gte: comparisonRule((value, limit) => value >= limit),
  lt: comparisonRule((value, limit) => value < limit),
  lte: comparisonRule((value, limit) => value <= limit),

  minLength: {
    params: ['min'],
    messageKey: (value) => (Array.isArray(value) ? 'minLength.array' : 'minLength'),
    validate: (value, [min]) => lengthOf(value) >= toNumber(min),
  },

  maxLength: {
    params: ['max'],
    messageKey: (value) => (Array.isArray(value) ? 'maxLength.array' : 'maxLength'),
    validate: (value, [max]) => lengthOf(value) <= toNumber(max),
  },

  pattern: {
    // In the string syntax, everything after "pattern:" is the expression (commas included)
    rawParams: true,
    validate: (value, [pattern]) => toRegExp(pattern).test(String(value)),
  },

  in: {
    validate: (value, values) => values.map(String).includes(String(value)),
  },

  notIn: {
    validate: (value, values) => !values.map(String).includes(String(value)),
  },

  same: {
    params: ['other'],
    validate: (value, [other], context) => String(value) === String(context.valueOf(other) ?? ''),
  },

  different: {
    params: ['other'],
    validate: (value, [other], context) => String(value) !== String(context.valueOf(other) ?? ''),
  },

  prohibitedUnless: {
    // Like Laravel's prohibited_unless: the field must be empty unless another field has one of the values
    params: ['other'],
    messageVars: ([, ...values]) => ({ values: values.join(', ') }),
    validate: (value, [other, ...values], context) =>
      values.map(String).includes(String(context.valueOf(other) ?? '')),
  },

  ...fileRules,
};
