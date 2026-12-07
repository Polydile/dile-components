/**
 * Language of the built-in messages of Dile Components (validation messages, field errors...).
 *
 * The default language is kept in a global registry under `Symbol.for('dile.defaultLanguage')`,
 * so packages that do not depend on @dile/ui (like @dile/validation) can read the same value.
 */
export const DEFAULT_LANGUAGE_KEY = Symbol.for('dile.defaultLanguage');

/**
 * Sets the language used by every Dile component that has no closer language
 * (its own property, the language of its form or a `lang` attribute). Takes precedence
 * over the `lang` attribute of the document. `null` removes it.
 * @param {string|null} language - e.g. 'es', 'en'
 */
export function setDefaultLanguage(language) {
  if (language) {
    globalThis[DEFAULT_LANGUAGE_KEY] = String(language);
  } else {
    delete globalThis[DEFAULT_LANGUAGE_KEY];
  }
}

/** The language set with setDefaultLanguage(), or undefined */
export function getDefaultLanguage() {
  return globalThis[DEFAULT_LANGUAGE_KEY];
}

/** Parent of a node in the composed tree: the parent node, or the host of a shadow root */
function composedParent(node) {
  return node.parentNode || node.host || null;
}

/**
 * Language of an element, as a language tag ('es', 'es-ES'...). The first one found wins:
 *
 * 1. `explicit`, usually the `language` or `locale` property of the element.
 * 2. The closest ancestor, crossing shadow roots, that is a DileForm with a `language`
 *    or that has a `lang` attribute (the document element aside).
 * 3. The default language set with setDefaultLanguage().
 * 4. The `lang` attribute of the document.
 * 5. `fallback`, `'en'` by default.
 * @param {Node} [element]
 * @param {string} [explicit]
 * @param {string} [fallback='en']
 * @returns {string}
 */
export function resolveLanguage(element, explicit, fallback = 'en') {
  if (explicit) {
    return String(explicit);
  }
  const documentElement = typeof document !== 'undefined' ? document.documentElement : null;
  let node = element || null;
  while (node && node !== documentElement) {
    if (node.nodeType === 1) {
      if (node !== element && node.isDileForm && node.language) {
        return String(node.language);
      }
      const lang = node.getAttribute('lang');
      if (lang) {
        return lang;
      }
    }
    node = composedParent(node);
  }
  return getDefaultLanguage() || documentElement?.lang || fallback;
}

/** Two-letter, lowercase code of a language tag: 'es-ES' → 'es' */
export function languageCode(language) {
  return String(language || 'en').slice(0, 2).toLowerCase();
}

/** Two-letter code of the language of an element. See resolveLanguage() */
export function resolveLanguageCode(element, explicit) {
  return languageCode(resolveLanguage(element, explicit));
}
