import { builtInRules } from '../rules/index.js';
import { defaultMessages } from './messages.js';

const rules = { ...builtInRules };
const messages = {
  en: { ...defaultMessages.en },
  es: { ...defaultMessages.es },
};

/**
 * Registers a rule, available for every validator of the application.
 * Registering an existing name replaces that rule.
 * @param {string} name
 * @param {{ validate: Function, implicit?: boolean, params?: string[], rawParams?: boolean, message?: string|Object|Function }} rule
 */
export function registerRule(name, rule) {
  if (!rule || typeof rule.validate !== 'function') {
    throw new Error(`[@dile/validation] The rule "${name}" must have a validate() function.`);
  }
  rules[name] = rule;
}

/** Rule registered with this name, or undefined */
export function getRule(name) {
  return rules[name];
}

/**
 * Adds or replaces messages of a language, keyed by rule name.
 * @param {string} language - e.g. 'en', 'es', 'fr'
 * @param {Object<string, string>} newMessages
 */
export function registerMessages(language, newMessages) {
  messages[language] = { ...(messages[language] || {}), ...newMessages };
}

/** Registered message of a rule in a language, or undefined */
export function getRegisteredMessage(language, key) {
  return messages[language]?.[key];
}
