import { getRule } from './registry.js';

/**
 * Normalizes the rules of a field to a list of `{ name, params, message, validate }` items.
 *
 * Accepted formats:
 * - String with rules separated by "|": `"required|email|maxLength:120|between:1,10"`.
 *   Parameters go after ":" separated by commas. Do not use it for patterns containing "|".
 * - Array, each item being:
 *   - a string: `'email'` or `'maxLength:120'`
 *   - an array `[name, ...params]`: `['maxLength', 120]`, `['pattern', /^[a-z]+$/]`
 *   - a function `(value, context) => true | false | string` (inline rule)
 *   - an object `{ rule, params, message }`, or `{ validate, message, implicit }` for an inline rule.
 *   Inline rules are skipped on empty values unless `implicit` is true.
 * - Object `{ rules, dependsOn }`, used in schemas to declare the fields a field depends on.
 *   `rules` is any of the formats above; `dependsOn` is ignored here (used by DileFormValidation).
 * @param {string|Array|Function|Object|null|undefined} rules
 * @param {Object<string, Object>} [localRules] - rules known only by the caller (checked before the registry)
 * @returns {Array<{ name: string|null, params: Array, message?: string, validate?: Function }>}
 */
export function parseRules(rules, localRules = {}) {
  if (rules === undefined || rules === null || rules === '') {
    return [];
  }
  if (typeof rules === 'string') {
    return rules.split('|').map(part => part.trim()).filter(Boolean).map(text => parseRuleString(text, localRules));
  }
  if (isRulesEntry(rules)) {
    return parseRules(rules.rules, localRules);
  }
  if (!Array.isArray(rules)) {
    return [normalizeItem(rules, localRules)];
  }
  return rules.map(item => normalizeItem(item, localRules));
}

function normalizeItem(item, localRules) {
  if (typeof item === 'string') {
    return parseRuleString(item, localRules);
  }
  if (typeof item === 'function') {
    return { name: null, params: [], validate: item };
  }
  if (Array.isArray(item)) {
    const [name, ...params] = item;
    return { name, params };
  }
  if (item && typeof item === 'object') {
    if (typeof item.validate === 'function') {
      return { name: item.name ?? null, params: item.params ?? [], message: item.message, validate: item.validate, implicit: item.implicit };
    }
    return { name: item.rule, params: item.params ?? [], message: item.message };
  }
  throw new Error(`[@dile/validation] Rule format not supported: ${String(item)}`);
}

function parseRuleString(text, localRules) {
  const colon = text.indexOf(':');
  if (colon === -1) {
    return { name: text, params: [] };
  }
  const name = text.slice(0, colon).trim();
  const rawParams = text.slice(colon + 1);
  const params = (localRules[name] ?? getRule(name))?.rawParams
    ? [rawParams]
    : rawParams.split(',').map(param => param.trim());
  return { name, params };
}

/** Schema entry `{ rules, dependsOn }` (not a rule object `{ rule }` or `{ validate }`) */
function isRulesEntry(item) {
  return !!item && typeof item === 'object' && 'rules' in item && !('rule' in item) && typeof item.validate !== 'function';
}
