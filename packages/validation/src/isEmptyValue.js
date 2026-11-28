/**
 * Emptiness criterion of the validation, the same one used by the required check of DileForm:
 * `undefined`, `null`, empty or whitespace-only strings and empty arrays are empty.
 * `false` is a value (checkbox-like fields decide it with their own `isEmpty()` inside a form).
 * @param {*} value
 * @returns {boolean}
 */
export function isEmptyValue(value) {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === 'string') {
    return value.trim() === '';
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return false;
}
