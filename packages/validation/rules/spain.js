/**
 * Spanish rules of @dile/validation: tax IDs and postal codes. They are not built in:
 * importing this module registers them, with their messages in English and Spanish.
 *
 * ```javascript
 * import '@dile/validation/rules/spain.js';
 *
 * static validations = {
 *   vat_number: 'spanishFiscalId:country_code',
 *   postal_code: 'spanishPostalCode:country_code,province',
 * };
 * ```
 *
 * Both rules take, as first parameter, the name of an optional country field: then they only
 * apply when that field is `ES`.
 */

import { registerRule, registerMessages } from '../src/registry.js';

/** Codes of the Spanish provinces (first two digits of their postal codes) and their names */
export const SPANISH_PROVINCES = {
  '01': 'Álava',
  '02': 'Albacete',
  '03': 'Alicante',
  '04': 'Almería',
  '05': 'Ávila',
  '06': 'Badajoz',
  '07': 'Illes Balears',
  '08': 'Barcelona',
  '09': 'Burgos',
  '10': 'Cáceres',
  '11': 'Cádiz',
  '12': 'Castellón',
  '13': 'Ciudad Real',
  '14': 'Córdoba',
  '15': 'A Coruña',
  '16': 'Cuenca',
  '17': 'Girona',
  '18': 'Granada',
  '19': 'Guadalajara',
  '20': 'Gipuzkoa',
  '21': 'Huelva',
  '22': 'Huesca',
  '23': 'Jaén',
  '24': 'León',
  '25': 'Lleida',
  '26': 'La Rioja',
  '27': 'Lugo',
  '28': 'Madrid',
  '29': 'Málaga',
  '30': 'Murcia',
  '31': 'Navarra',
  '32': 'Ourense',
  '33': 'Asturias',
  '34': 'Palencia',
  '35': 'Las Palmas',
  '36': 'Pontevedra',
  '37': 'Salamanca',
  '38': 'Santa Cruz de Tenerife',
  '39': 'Cantabria',
  '40': 'Segovia',
  '41': 'Sevilla',
  '42': 'Soria',
  '43': 'Tarragona',
  '44': 'Teruel',
  '45': 'Toledo',
  '46': 'Valencia',
  '47': 'Valladolid',
  '48': 'Bizkaia',
  '49': 'Zamora',
  '50': 'Zaragoza',
  '51': 'Ceuta',
  '52': 'Melilla',
};

const NIF_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const CIF_CONTROL_LETTERS = 'JABCDEFGHI';
const CIF_DIGIT_ONLY_LETTERS = 'ABEH';
const CIF_LETTER_ONLY_LETTERS = 'KPQS';

const nifLetter = (digits) => NIF_LETTERS[Number(digits) % 23];

function isValidCifControl(letter, digits, control) {
  let sum = 0;
  [...digits].forEach((char, position) => {
    let digit = Number(char);
    if (position % 2 === 0) {
      digit *= 2;
      digit = digit > 9 ? digit - 9 : digit;
    }
    sum += digit;
  });
  const lastDigit = sum % 10;
  const controlDigit = lastDigit === 0 ? 0 : 10 - lastDigit;
  const controlLetter = CIF_CONTROL_LETTERS[controlDigit];
  if (CIF_DIGIT_ONLY_LETTERS.includes(letter)) {
    return control === String(controlDigit);
  }
  if (CIF_LETTER_ONLY_LETTERS.includes(letter)) {
    return control === controlLetter;
  }
  return control === String(controlDigit) || control === controlLetter;
}

/**
 * Error of a Spanish tax ID (NIF, NIE or CIF): `'format'`, `'control'` (wrong control letter or
 * digit) or `''` when it is valid. Lowercase letters and surrounding spaces are accepted.
 * @param {string} value
 * @returns {''|'format'|'control'}
 */
export function spanishFiscalIdError(value) {
  const id = String(value).trim().toUpperCase();
  let match = id.match(/^(\d{8})([A-Z])$/);
  if (match) {
    return nifLetter(match[1]) === match[2] ? '' : 'control';
  }
  match = id.match(/^([XYZ])(\d{7})([A-Z])$/);
  if (match) {
    const digits = 'XYZ'.indexOf(match[1]) + match[2];
    return nifLetter(digits) === match[3] ? '' : 'control';
  }
  match = id.match(/^([A-HJNP-SUVW])(\d{7})([0-9A-J])$/);
  if (match) {
    return isValidCifControl(match[1], match[2], match[3]) ? '' : 'control';
  }
  return 'format';
}

/**
 * Error of a Spanish postal code: `'format'` (not 5 digits starting with a province code),
 * `'province'` (it belongs to another province than `provinceCode`) or `''` when it is valid.
 * @param {string} value
 * @param {string} [provinceCode] - two-digit code of the province, when it is known
 * @returns {''|'format'|'province'}
 */
export function spanishPostalCodeError(value, provinceCode) {
  const postalCode = String(value).trim();
  if (!/^\d{5}$/.test(postalCode) || !SPANISH_PROVINCES[postalCode.slice(0, 2)]) {
    return 'format';
  }
  if (SPANISH_PROVINCES[provinceCode] && !postalCode.startsWith(provinceCode)) {
    return 'province';
  }
  return '';
}

/** The country field (first parameter, optional) limits the rule to Spain */
const appliesInSpain = (countryField, context) => !countryField || context.valueOf(countryField) === 'ES';

const provinceOf = (provinceField, context) => (provinceField ? String(context.valueOf(provinceField) ?? '') : '');

registerRule('spanishFiscalId', {
  params: ['country'],
  validate: (value, [countryField], context) =>
    !appliesInSpain(countryField, context) || spanishFiscalIdError(value) === '',
  messageKey: (value) => (spanishFiscalIdError(value) === 'control' ? 'spanishFiscalId.control' : 'spanishFiscalId'),
});

registerRule('spanishPostalCode', {
  params: ['country', 'province'],
  validate: (value, [countryField, provinceField], context) =>
    !appliesInSpain(countryField, context)
    || spanishPostalCodeError(value, provinceOf(provinceField, context)) === '',
  messageKey: (value, [, provinceField], context) =>
    spanishPostalCodeError(value, provinceOf(provinceField, context)) === 'province'
      ? 'spanishPostalCode.province'
      : 'spanishPostalCode',
  messageVars: ([, provinceField], context) => ({
    province: SPANISH_PROVINCES[provinceOf(provinceField, context)] ?? '',
  }),
});

registerMessages('en', {
  spanishFiscalId: 'Enter a valid Spanish tax ID (NIF, NIE or CIF).',
  'spanishFiscalId.control': 'The control letter or digit of the tax ID is not correct.',
  spanishPostalCode: 'A Spanish postal code has 5 digits and starts with a province code (01–52).',
  'spanishPostalCode.province': 'The postal code {input} does not belong to the province of {province}.',
});

registerMessages('es', {
  spanishFiscalId: 'El CIF/NIF no tiene un formato válido.',
  'spanishFiscalId.control': 'La letra o dígito de control del CIF/NIF no es correcto.',
  spanishPostalCode: 'El código postal español debe tener 5 cifras y empezar por un código de provincia (01–52).',
  'spanishPostalCode.province': 'El código postal {input} no corresponde a la provincia de {province}.',
});
