/**
 * Banking rules of @dile/validation: IBAN, BIC and SEPA mandate references. They are not
 * built in: importing this module registers them, with their messages in English and Spanish.
 *
 * ```javascript
 * import '@dile/validation/rules/banking.js';
 *
 * static validations = {
 *   iban: 'iban:sepa',
 *   bic: 'bic',
 *   mandate_reference: 'sepaMandateReference',
 * };
 * ```
 */

import { registerRule, registerMessages } from '../src/registry.js';

/** ISO 3166-1 alpha-2 codes of the countries of the SEPA scheme (European Payments Council) */
export const SEPA_COUNTRY_CODES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'CH', 'GB', 'MC', 'SM', 'AD', 'VA',
];

/** Check digits of an IBAN with the ISO 7064 MOD 97-10 algorithm */
function hasValidIbanCheckDigits(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const digits = /\d/.test(char) ? char : String(char.charCodeAt(0) - 55);
    for (const digit of digits) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }
  return remainder === 1;
}

/**
 * Error of an IBAN: `'format'`, `'checkDigits'`, `'sepa'` (with `sepaOnly`, a country outside
 * the SEPA scheme) or `''` when it is valid. Spaces and lowercase letters are accepted.
 * @param {string} value
 * @param {boolean} [sepaOnly]
 * @returns {''|'format'|'checkDigits'|'sepa'}
 */
export function ibanError(value, sepaOnly = false) {
  const iban = String(value).replace(/ /g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return 'format';
  if (!hasValidIbanCheckDigits(iban)) return 'checkDigits';
  if (sepaOnly && !SEPA_COUNTRY_CODES.includes(iban.slice(0, 2))) return 'sepa';
  return '';
}

/** True for a BIC (ISO 9362): 8 or 11 uppercase characters, the first 6 letters */
export function isValidBic(value) {
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(String(value));
}

/**
 * Error of a SEPA mandate reference (Unique Mandate Reference): `'length'` (more than 35
 * characters), `'characters'` (outside the SEPA character set), `'slash'` (starts or ends with
 * "/" or contains "//") or `''` when it is valid.
 * @param {string} value
 * @returns {''|'length'|'characters'|'slash'}
 */
export function sepaMandateReferenceError(value) {
  const reference = String(value);
  if (reference.length > 35) return 'length';
  if (!/^[A-Za-z0-9/\-?:().,'+ ]+$/.test(reference)) return 'characters';
  if (reference.startsWith('/') || reference.endsWith('/') || reference.includes('//')) return 'slash';
  return '';
}

const reasonKey = (rule, reason, defaultReason) => (reason && reason !== defaultReason ? `${rule}.${reason}` : rule);

/** `iban`, or `iban:sepa` to accept only countries of the SEPA scheme */
registerRule('iban', {
  params: ['scope'],
  validate: (value, [scope]) => ibanError(value, scope === 'sepa') === '',
  messageKey: (value, [scope]) => reasonKey('iban', ibanError(value, scope === 'sepa'), 'format'),
});

registerRule('bic', {
  validate: (value) => isValidBic(value),
});

registerRule('sepaMandateReference', {
  validate: (value) => sepaMandateReferenceError(value) === '',
  messageKey: (value) => reasonKey('sepaMandateReference', sepaMandateReferenceError(value), 'characters'),
});

registerMessages('en', {
  iban: 'The IBAN does not have a valid format.',
  'iban.checkDigits': 'The IBAN is not valid: the check digits do not match.',
  'iban.sepa': 'The IBAN must belong to a country of the SEPA area.',
  bic: 'The BIC/SWIFT does not have a valid format.',
  sepaMandateReference: 'The mandate reference has characters not allowed by the SEPA standard.',
  'sepaMandateReference.length': 'The mandate reference cannot have more than 35 characters.',
  'sepaMandateReference.slash': 'The mandate reference cannot start or end with "/", or contain "//".',
});

registerMessages('es', {
  iban: 'El IBAN no tiene un formato válido.',
  'iban.checkDigits': 'El IBAN no es válido: el dígito de control no coincide.',
  'iban.sepa': 'El IBAN debe pertenecer a un país de la zona SEPA.',
  bic: 'El BIC/SWIFT no tiene un formato válido.',
  sepaMandateReference: 'La referencia de mandato contiene caracteres no permitidos por el estándar SEPA.',
  'sepaMandateReference.length': 'La referencia de mandato no puede tener más de 35 caracteres.',
  'sepaMandateReference.slash': 'La referencia de mandato no puede empezar ni terminar con "/", ni contener "//".',
});
