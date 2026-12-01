import { parseRules } from './parseRules.js';
import { getRule, getRegisteredMessage } from './registry.js';
import { isEmptyValue } from './isEmptyValue.js';

/**
 * Rule engine of @dile/validation. It does not depend on the DOM: it can validate
 * plain data objects, and it is used by the DileFormValidation mixin for form fields.
 */
export class Validator {
  /**
   * @param {Object} [options]
   * @param {Object<string, Object>} [options.rules] - local rules, only for this validator (checked before the registry)
   * @param {Object<string, string>} [options.messages] - messages overriding the defaults, keyed by
   *   `field.rule` or `rule`
   * @param {string} [options.language] - language of the default messages. Defaults to the document language, then 'en'
   */
  constructor({ rules = {}, messages = {}, language } = {}) {
    this.rules = rules;
    this.messages = messages;
    this.language = language;
  }

  /**
   * Validates a data object against a schema `{ field: rules }`.
   * @param {Object} data
   * @param {Object<string, string|Array>} schema
   * @returns {Promise<{ valid: boolean, errors: Object<string, string> }>}
   */
  async validate(data = {}, schema = {}) {
    const errors = {};
    for (const name of Object.keys(schema)) {
      const error = await this.validateValue(data[name], schema[name], {
        name,
        valueOf: (other) => data[other],
      });
      if (error) {
        errors[name] = error;
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  /**
   * Validates a value against a list of rules. The first error wins.
   * @param {*} value
   * @param {string|Array|Function|Object} rules - also an entry `{ rules, when }`: when `when(context)`
   *   returns false, the rules are not checked and the value is valid
   * @param {Object} [context] - `name`, `label`, `valueOf(name)`, `labelOf(name)`, `isEmpty(value)`,
   *   `field`, `form` and any other data for custom rules
   * @returns {Promise<string>} the error message, or '' when the value is valid
   */
  async validateValue(value, rules, context = {}) {
    const fullContext = {
      isEmpty: isEmptyValue,
      valueOf: () => undefined,
      labelOf: (name) => name,
      ...context,
      language: context.language || this.currentLanguage,
    };
    if (isConditionalEntry(rules) && !(await rules.when({ ...fullContext, value }))) {
      return '';
    }
    const empty = fullContext.isEmpty(value);
    for (const item of parseRules(rules, this.rules)) {
      const rule = item.validate ? item : this.getRule(item.name);
      if (!rule) {
        throw new Error(`[@dile/validation] Unknown rule "${item.name}".`);
      }
      if (empty && !rule.implicit) {
        continue;
      }
      const result = item.validate
        ? await item.validate(value, fullContext)
        : await rule.validate(value, item.params, fullContext);
      if (result === true || result === '' || result === undefined || result === null) {
        continue;
      }
      if (typeof result === 'string') {
        return result;
      }
      return this.getMessage(item, rule, value, fullContext);
    }
    return '';
  }

  /** Rule by name: local rules first, then the registry */
  getRule(name) {
    return this.rules[name] ?? getRule(name);
  }

  /**
   * Language of the messages: the `language` of the validator, the default language set with
   * setDefaultLanguage() of @dile/ui (shared through Symbol.for('dile.defaultLanguage')),
   * the `lang` attribute of the document or English.
   */
  get currentLanguage() {
    const documentLanguage = typeof document !== 'undefined' ? document.documentElement.lang : '';
    const defaultLanguage = globalThis[Symbol.for('dile.defaultLanguage')];
    return String(this.language || defaultLanguage || documentLanguage || 'en').slice(0, 2).toLowerCase();
  }

  /**
   * Message of a failed rule. Order: message of the schema item, validator messages
   * (`field.rule` — plus `items.rule` and `items.*.rule` for array keys like `items.0` —,
   * then `rule`), registered messages of the language, message of the rule,
   * English, and the generic "invalid" message.
   */
  getMessage(item, rule, value, context) {
    const key = item.name
      ? (rule.messageKey ? rule.messageKey(value, item.params, context) : item.name)
      : 'invalid';
    const language = context.language;
    const template =
      item.message ??
      fieldMessageKeys(context.name, key).map(k => this.messages[k]).find(m => m !== undefined) ??
      this.messages[key] ??
      getRegisteredMessage(language, key) ??
      ruleMessage(rule, language, item.params, context) ??
      getRegisteredMessage('en', key) ??
      ruleMessage(rule, 'en', item.params, context) ??
      this.messages.invalid ??
      getRegisteredMessage(language, 'invalid') ??
      getRegisteredMessage('en', 'invalid');
    return interpolate(template, item, rule, context, value);
  }
}

/** Per-field message keys of a rule, most specific first: `name.rule`, then `items.rule` and `items.*.rule` for array keys */
function fieldMessageKeys(name, key) {
  if (!name) {
    return [];
  }
  const baseName = String(name).replace(/\[\]$/, '').replace(/\.\d+$/, '');
  const keys = [`${name}.${key}`];
  if (baseName !== name) {
    keys.push(`${baseName}.${key}`, `${baseName}.*.${key}`);
  }
  return keys;
}

function ruleMessage(rule, language, params, context) {
  const { message } = rule;
  if (typeof message === 'function') {
    return message(params, context);
  }
  if (message && typeof message === 'object') {
    return message[language];
  }
  return language === 'en' ? message : undefined;
}

function interpolate(template, item, rule, context, value) {
  const vars = {
    label: context.label ?? context.name ?? '',
    input: value === undefined || value === null || typeof value === 'object' ? '' : String(value),
  };
  const shownParams = rule.displayParams ? rule.displayParams(item.params) : item.params;
  (rule.params || []).forEach((paramName, index) => {
    const param = shownParams[index];
    vars[paramName] = paramName === 'other' ? context.labelOf(param) : param;
  });
  vars.values = shownParams.join(', ');
  Object.assign(vars, rule.messageVars?.(item.params, context));
  return String(template).replace(/\{(\w+)\}/g, (match, name) => (vars[name] !== undefined ? vars[name] : match));
}

/** True for a schema entry `{ rules, when }` with a condition */
function isConditionalEntry(rules) {
  return !!rules && typeof rules === 'object' && !Array.isArray(rules) && 'rules' in rules && typeof rules.when === 'function';
}
