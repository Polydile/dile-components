/**
 * Generic mask pattern that supports letters (A/a/X/x), numbers (0), and literal characters.
 * Pattern definition:
 *   'A' = uppercase letter only - will be transformed to UPPERCASE
 *   'a' = lowercase letter only - will be transformed to lowercase
 *   'X' = letter or digit - will be transformed to UPPERCASE if letter
 *   'x' = letter or digit - will be transformed to lowercase if letter
 *   '0' = digit only (0-9)
 *   other chars = fixed literal characters in the mask (added only when next block is filled)
 *
 * Examples:
 *   'aa00 0000 0000 0000 0000' = IBAN format (lowercase letters + digits with lazy spaces)
 *   'AA-XXXX-0000-0000' = Mixed format with lazy separators
 *   '(000) 000-0000' = US phone format
 */
export class MaskPattern {
  constructor(pattern, language = 'en', lazySeparators = false) {
    this.pattern = pattern;
    this.language = language;
    this.lazySeparators = lazySeparators;
    this.parsePattern();
  }

  parsePattern() {
    this.patternMap = [];
    
    for (let i = 0; i < this.pattern.length; i++) {
      const char = this.pattern[i];
      if (char === 'A') {
        this.patternMap.push({ type: 'letterUpper', index: i });
      } else if (char === 'a') {
        this.patternMap.push({ type: 'letterLower', index: i });
      } else if (char === 'X') {
        this.patternMap.push({ type: 'alphanumUpper', index: i });
      } else if (char === 'x') {
        this.patternMap.push({ type: 'alphanumLower', index: i });
      } else if (char === '0') {
        this.patternMap.push({ type: 'digit', index: i });
      } else {
        this.patternMap.push({ type: 'literal', char, index: i });
      }
    }
  }

  setPattern(newPattern) {
    this.pattern = newPattern;
    this.parsePattern();
  }

  setLanguage(language) {
    this.language = language;
  }

  setLazySeparators(lazy) {
    this.lazySeparators = lazy;
  }

  getTotalCharactersExpected() {
    return this.patternMap.filter(p => p.type !== 'literal').length;
  }

  maskIt(value) {
    let masked = '';
    let slotIndex = 0; // Position in input slots (non-literals only)
    
    for (let i = 0; i < this.patternMap.length; i++) {
      const patternInfo = this.patternMap[i];
      
      if (patternInfo.type === 'literal') {
        if (this.lazySeparators) {
          // Lazy literals: only add if there are more input characters to fill slots after this literal
          if (slotIndex < value.length) {
            masked += patternInfo.char;
          }
        } else {
          // Normal behavior: always add the literal
          masked += patternInfo.char;
        }
      } else {
        // This is an input slot position
        if (slotIndex < value.length) {
          masked += value[slotIndex];
          slotIndex++;
        } else {
          // No more input characters, stop
          break;
        }
      }
    }
    
    return masked;
  }

  /**
   * Validates if the given value matches the pattern requirements
   * Only validates positions that have been filled
   * Note: Validation only checks if a character is a letter or digit, 
   * actual case transformation is done by transformValue()
   */
  validate(value) {
    let valueIndex = 0;

    for (let i = 0; i < this.patternMap.length && valueIndex < value.length; i++) {
      const patternInfo = this.patternMap[i];

      if (patternInfo.type === 'letterUpper' || patternInfo.type === 'letterLower') {
        const char = value[valueIndex];
        if (!/[a-zA-Z]/.test(char)) {
          return {
            valid: false,
            error: this.getErrorMessage('invalidLetter', valueIndex + 1, char),
          };
        }
        valueIndex++;
      } else if (patternInfo.type === 'alphanumUpper' || patternInfo.type === 'alphanumLower') {
        const char = value[valueIndex];
        if (!/[a-zA-Z0-9]/.test(char)) {
          return {
            valid: false,
            error: this.getErrorMessage('invalidAlphanumeric', valueIndex + 1, char),
          };
        }
        valueIndex++;
      } else if (patternInfo.type === 'digit') {
        const char = value[valueIndex];
        if (!/[0-9]/.test(char)) {
          return {
            valid: false,
            error: this.getErrorMessage('invalidDigit', valueIndex + 1, char),
          };
        }
        valueIndex++;
      }
    }

    return { valid: true, error: null };
  }

  /**
   * True when the value has enough characters: all the positions of the mask or, with `minChars`,
   * at least that many (values of variable length, like IBANs).
   * @param {string} value - value without literals
   * @param {number} [minChars]
   */
  isComplete(value, minChars) {
    const total = this.getTotalCharactersExpected();
    const min = this.normalizeMinChars(minChars);
    return value.length >= min && value.length <= total;
  }

  /** Minimum number of characters: `minChars` when it is a number between 1 and the total, else the total */
  normalizeMinChars(minChars) {
    const total = this.getTotalCharactersExpected();
    const min = Number(minChars);
    return Number.isInteger(min) && min > 0 && min < total ? min : total;
  }

  /**
   * Description of the expected format in the language of the mask, by groups of positions in
   * order: "2 letters, 2 digits and 27 letters or digits". With `minChars`, it adds the range of
   * characters. Case is not mentioned: the component transforms it while typing.
   * @param {number} [minChars]
   * @returns {string}
   */
  getFormatDescription(minChars) {
    const texts = FORMAT_TEXTS[normalizeLanguage(this.language)];
    const groups = [];
    for (const { type } of this.patternMap) {
      const kind = SLOT_KINDS[type];
      if (!kind) continue;
      const last = groups[groups.length - 1];
      if (last && last.kind === kind) {
        last.count++;
      } else {
        groups.push({ kind, count: 1 });
      }
    }
    const parts = groups.map(({ kind, count }) => texts.group(count, kind));
    let description = parts.length > 1
      ? `${parts.slice(0, -1).join(', ')} ${texts.and} ${parts[parts.length - 1]}`
      : (parts[0] || '');
    const total = this.getTotalCharactersExpected();
    const min = this.normalizeMinChars(minChars);
    if (min < total) {
      description += texts.range(min, total);
    }
    return description;
  }

  /** True when all the positions of the mask are digits: letters can never be valid */
  isDigitsOnly() {
    return this.patternMap.every(({ type }) => type === 'digit' || type === 'literal');
  }

  /** Characters that can be typed in the mask: digits and, unless all the positions are digits, letters */
  getCleanValue(maskedValue) {
    return maskedValue.replace(this.isDigitsOnly() ? /[^0-9]/g : /[^a-zA-Z0-9]/g, '');
  }

  /**
   * Transforms a clean value according to the pattern's case requirements
   * 'A' positions will be uppercase, 'a' positions will be lowercase
   * 'X' positions: if letter, uppercase; if digit, unchanged
   * 'x' positions: if letter, lowercase; if digit, unchanged
   * Returns only the transformed value (letters and digits), without literals
   * @param {string} cleanValue - The clean value (letters and digits only)
   * @returns {string} The transformed value with case applied (no literals)
   */
  transformValue(cleanValue) {
    let result = '';
    let valueIndex = 0;

    for (let i = 0; i < this.patternMap.length; i++) {
      const patternInfo = this.patternMap[i];

      if (patternInfo.type === 'letterUpper') {
        if (valueIndex < cleanValue.length) {
          result += cleanValue[valueIndex].toUpperCase();
          valueIndex++;
        }
      } else if (patternInfo.type === 'letterLower') {
        if (valueIndex < cleanValue.length) {
          result += cleanValue[valueIndex].toLowerCase();
          valueIndex++;
        }
      } else if (patternInfo.type === 'alphanumUpper') {
        if (valueIndex < cleanValue.length) {
          const char = cleanValue[valueIndex];
          result += /[a-zA-Z]/.test(char) ? char.toUpperCase() : char;
          valueIndex++;
        }
      } else if (patternInfo.type === 'alphanumLower') {
        if (valueIndex < cleanValue.length) {
          const char = cleanValue[valueIndex];
          result += /[a-zA-Z]/.test(char) ? char.toLowerCase() : char;
          valueIndex++;
        }
      } else if (patternInfo.type === 'digit') {
        if (valueIndex < cleanValue.length) {
          result += cleanValue[valueIndex];
          valueIndex++;
        }
      }
      // Note: We skip literals here, they will be added by maskIt()
    }

    return result;
  }

  getErrorMessage(type, position, char) {
    const messages = {
      en: {
        invalidLetter: `Position ${position}: expected a letter but got "${char}"`,
        invalidDigit: `Position ${position}: expected a digit but got "${char}"`,
        invalidAlphanumeric: `Position ${position}: expected a letter or digit but got "${char}"`,
      },
      es: {
        invalidLetter: `Posición ${position}: se esperaba una letra pero recibió "${char}"`,
        invalidDigit: `Posición ${position}: se esperaba un dígito pero recibió "${char}"`,
        invalidAlphanumeric: `Posición ${position}: se esperaba una letra o dígito pero recibió "${char}"`,
      },
      fr: {
        invalidLetter: `Position ${position} : lettre attendue mais reçu "${char}"`,
        invalidDigit: `Position ${position} : chiffre attendu mais reçu "${char}"`,
        invalidAlphanumeric: `Position ${position} : lettre ou chiffre attendu mais reçu "${char}"`,
      },
      de: {
        invalidLetter: `Position ${position}: Buchstabe erwartet, aber "${char}" erhalten`,
        invalidDigit: `Position ${position}: Ziffer erwartet, aber "${char}" erhalten`,
        invalidAlphanumeric: `Position ${position}: Buchstabe oder Ziffer erwartet, aber "${char}" erhalten`,
      },
      ca: {
        invalidLetter: `Posició ${position}: s'esperava una lletra però va rebre "${char}"`,
        invalidDigit: `Posició ${position}: s'esperava un dígit però va rebre "${char}"`,
        invalidAlphanumeric: `Posició ${position}: s'esperava una lletra o dígit però va rebre "${char}"`,
      },
    };

    const lang = messages[normalizeLanguage(this.language)] || messages['en'];
    return lang[type] || '';
  }
}

/** Kind of character of each slot type, used in the format description */
const SLOT_KINDS = {
  letterUpper: 'letter',
  letterLower: 'letter',
  alphanumUpper: 'alphanumeric',
  alphanumLower: 'alphanumeric',
  digit: 'digit',
};

/** Two-letter language code of the mask messages ('cat' and 'ca-ES' are 'ca'), 'en' when unknown */
export function normalizeLanguage(language) {
  const code = String(language || 'en').slice(0, 2).toLowerCase();
  return FORMAT_TEXTS[code] ? code : 'en';
}

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const FORMAT_TEXTS = {
  en: {
    and: 'and',
    group: (count, kind) => ({
      letter: plural(count, 'letter', 'letters'),
      digit: plural(count, 'digit', 'digits'),
      alphanumeric: plural(count, 'letter or digit', 'letters or digits'),
    })[kind],
    range: (min, max) => ` (from ${min} to ${max} characters)`,
  },
  es: {
    and: 'y',
    group: (count, kind) => ({
      letter: plural(count, 'letra', 'letras'),
      digit: plural(count, 'dígito', 'dígitos'),
      alphanumeric: plural(count, 'letra o dígito', 'letras o dígitos'),
    })[kind],
    range: (min, max) => ` (de ${min} a ${max} caracteres)`,
  },
  fr: {
    and: 'et',
    group: (count, kind) => ({
      letter: plural(count, 'lettre', 'lettres'),
      digit: plural(count, 'chiffre', 'chiffres'),
      alphanumeric: plural(count, 'lettre ou chiffre', 'lettres ou chiffres'),
    })[kind],
    range: (min, max) => ` (de ${min} à ${max} caractères)`,
  },
  de: {
    and: 'und',
    group: (count, kind) => ({
      letter: plural(count, 'Buchstabe', 'Buchstaben'),
      digit: plural(count, 'Ziffer', 'Ziffern'),
      alphanumeric: plural(count, 'Buchstabe oder Ziffer', 'Buchstaben oder Ziffern'),
    })[kind],
    range: (min, max) => ` (${min} bis ${max} Zeichen)`,
  },
  ca: {
    and: 'i',
    group: (count, kind) => ({
      letter: plural(count, 'lletra', 'lletres'),
      digit: plural(count, 'dígit', 'dígits'),
      alphanumeric: plural(count, 'lletra o dígit', 'lletres o dígits'),
    })[kind],
    range: (min, max) => ` (de ${min} a ${max} caràcters)`,
  },
};
