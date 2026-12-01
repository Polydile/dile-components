import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Validator } from './Validator.js';
import { registerRule, registerMessages } from './registry.js';

const v = new Validator({ language: 'en' });
const check = (value, rules, context) => v.validateValue(value, rules, context);

describe('built-in rules', () => {
  test('required, with the shared emptiness criterion', async () => {
    assert.equal(await check('', 'required'), 'This field is required.');
    assert.equal(await check('   ', 'required'), 'This field is required.');
    assert.equal(await check([], 'required'), 'This field is required.');
    assert.equal(await check(null, 'required'), 'This field is required.');
    assert.equal(await check(false, 'required'), '');
    assert.equal(await check(0, 'required'), '');
    assert.equal(await check('a', 'required'), '');
  });

  test('non-implicit rules skip empty values', async () => {
    assert.equal(await check('', 'email|minLength:5|numeric'), '');
  });

  test('requiredIf', async () => {
    const context = { valueOf: (name) => ({ type: 'company', other: '' }[name]) };
    assert.equal(await check('', 'requiredIf:type,company', context), 'This field is required.');
    assert.equal(await check('', 'requiredIf:type,person', context), '');
    assert.equal(await check('', 'requiredIf:other', context), '');
    assert.equal(await check('', 'requiredIf:type', context), 'This field is required.');
  });

  test('accepted', async () => {
    for (const value of [true, 'true', 1, '1', 'yes', 'on']) {
      assert.equal(await check(value, 'accepted'), '', String(value));
    }
    assert.equal(await check(false, 'accepted'), 'This field must be accepted.');
    assert.equal(await check('', 'accepted'), 'This field must be accepted.');
  });

  test('email and url', async () => {
    assert.equal(await check('ana@example.com', 'email'), '');
    assert.equal(await check('ana@example', 'email'), 'Enter a valid email address.');
    assert.equal(await check('https://dile-components.com', 'url'), '');
    assert.equal(await check('ftp://x.com', 'url'), 'Enter a valid URL.');
    assert.equal(await check('not a url', 'url'), 'Enter a valid URL.');
  });

  test('numeric and integer accept numeric strings', async () => {
    assert.equal(await check('10.5', 'numeric'), '');
    assert.equal(await check(' 7 ', 'integer'), '');
    assert.equal(await check('10,5', 'numeric'), 'Enter a number.');
    assert.equal(await check('10.5', 'integer'), 'Enter a whole number.');
  });

  test('decimal, like Laravel: between min and max decimal places', async () => {
    for (const value of ['12', '12.5', '12.50', ' 0.00 ', '-3.1', '+4', '12.', '.5', 7, 7.25]) {
      assert.equal(await check(value, 'decimal:0,2'), '', String(value));
    }
    for (const value of ['12.345', '12,5', 'abc', '.', '1.2.3', '1e5', '-', 1.234]) {
      assert.equal(await check(value, 'decimal:0,2'), 'The value must have between 0 and 2 decimal places.', String(value));
    }
    assert.equal(await check('', 'decimal:0,2'), '');
    assert.equal(await check(null, 'decimal:0,2'), '');
  });

  test('decimal with one parameter requires exactly that many places', async () => {
    assert.equal(await check('12.50', 'decimal:2'), '');
    assert.equal(await check('12.5', 'decimal:2'), 'The value must have exactly 2 decimal places.');
    assert.equal(await check('12', 'decimal:2'), 'The value must have exactly 2 decimal places.');
    assert.equal(await check('12.5', 'decimal:1,1'), '');
    assert.equal(await check('1.5', [['decimal', 2, 4]]), 'The value must have between 2 and 4 decimal places.');
    const es = new Validator({ language: 'es' });
    assert.equal(await es.validateValue('1.5', 'decimal:2'), 'El valor debe tener exactamente 2 decimales.');
    assert.equal(await es.validateValue('1.555', 'decimal:0,2'), 'El valor debe tener entre 0 y 2 decimales.');
  });

  test('min, max and between compare numbers, not lengths', async () => {
    assert.equal(await check('42', 'min:18'), '');
    assert.equal(await check('9', 'min:18'), 'The value must be 18 or greater.');
    assert.equal(await check('120', 'max:99'), 'The value must be 99 or less.');
    assert.equal(await check('5', 'between:1,10'), '');
    assert.equal(await check('11', 'between:1,10'), 'The value must be between 1 and 10.');
    assert.equal(await check('abc', 'min:1'), 'The value must be 1 or greater.');
  });

  test('gt, gte, lt and lte compare with a number', async () => {
    assert.equal(await check('1', 'gt:0'), '');
    assert.equal(await check('0', 'gt:0'), 'The value must be greater than 0.');
    assert.equal(await check('0.5', 'gt:0'), '');
    assert.equal(await check('-1', 'gt:-2'), '');
    assert.equal(await check('0', 'gte:0'), '');
    assert.equal(await check('-0.01', 'gte:0'), 'The value must be greater than or equal to 0.');
    assert.equal(await check('100', 'lt:100'), 'The value must be less than 100.');
    assert.equal(await check('99.9', 'lt:100'), '');
    assert.equal(await check('100', 'lte:100'), '');
    assert.equal(await check('101', 'lte:100'), 'The value must be less than or equal to 100.');
    assert.equal(await check('abc', 'gt:0'), 'The value must be greater than 0.');
    assert.equal(await check(5, [['gt', 0]]), '');
    const es = new Validator({ language: 'es' });
    assert.equal(await es.validateValue('0', 'gt:0'), 'El valor debe ser mayor que 0.');
  });

  test('gt, gte, lt and lte compare with another field, using its label', async () => {
    const context = { valueOf: (name) => ({ start: '10', empty: '' })[name], labelOf: (name) => (name === 'start' ? 'Start' : name) };
    assert.equal(await check('11', 'gt:start', context), '');
    assert.equal(await check('10', 'gt:start', context), 'The value must be greater than Start.');
    assert.equal(await check('10', 'gte:start', context), '');
    assert.equal(await check('12', 'lt:start', context), 'The value must be less than Start.');
    assert.equal(await check('3', 'gt:empty', context), '', 'passes when the other field has no number');
  });

  test('minLength and maxLength count characters or array items', async () => {
    assert.equal(await check('abc', 'minLength:3'), '');
    assert.equal(await check('ab', 'minLength:3'), 'Enter at least 3 characters.');
    assert.equal(await check('abcd', 'maxLength:3'), 'Enter no more than 3 characters.');
    assert.equal(await check(['a'], 'minLength:2'), 'Select at least 2 items.');
    assert.equal(await check(['a', 'b', 'c'], 'maxLength:2'), 'Select no more than 2 items.');
  });

  test('pattern matches the whole value with strings, RegExp as it is', async () => {
    assert.equal(await check('ABC', 'pattern:[A-Z]{3}'), '');
    assert.equal(await check('ABCD', 'pattern:[A-Z]{3}'), 'The format is not valid.');
    assert.equal(await check('xABCx', [['pattern', /[A-Z]{3}/]]), '');
  });

  test('in and notIn', async () => {
    assert.equal(await check('b', 'in:a,b'), '');
    assert.equal(await check('c', 'in:a,b'), 'The selected value is not valid.');
    assert.equal(await check('a', 'notIn:a,b'), 'The selected value is not valid.');
  });

  test('same and different use the label of the other field', async () => {
    const context = { valueOf: () => 'secret', labelOf: () => 'Password' };
    assert.equal(await check('secret', 'same:password', context), '');
    assert.equal(await check('other', 'same:password', context), 'This field must match Password.');
    assert.equal(await check('secret', 'different:password', context), 'This field must be different from Password.');
  });
});

describe('prohibitedUnless', () => {
  const vat = (value) => ({ valueOf: (name) => (name === 'vat' ? value : undefined), labelOf: () => 'VAT' });

  test('the field must be empty unless the other field has one of the values', async () => {
    assert.equal(await check('E1', 'prohibitedUnless:vat,0', vat('0')), '');
    assert.equal(await check('E1', 'prohibitedUnless:vat,0', vat(0)), '');
    assert.equal(await check('E1', 'prohibitedUnless:vat,0,4', vat(4)), '');
    assert.equal(await check('', 'prohibitedUnless:vat,0', vat('21')), '');
    assert.equal(
      await check('E1', 'prohibitedUnless:vat,0,4', vat('21')),
      'This field must be empty unless VAT is 0, 4.',
    );
  });
});

describe('messages', () => {
  test('{input} is replaced with the value', async () => {
    const validator = new Validator({ language: 'en', messages: { maxLength: '"{input}" is too long' } });
    assert.equal(await validator.validateValue('abcd', 'maxLength:3'), '"abcd" is too long');
  });

  test('messageKey receives the context', async () => {
    registerRule('testContextKey', {
      validate: () => false,
      messageKey: (value, params, context) => `testContextKey.${context.valueOf('kind')}`,
    });
    registerMessages('en', { 'testContextKey.company': 'Company message' });
    assert.equal(await check('x', 'testContextKey', { valueOf: () => 'company' }), 'Company message');
  });
});

describe('Validator', () => {
  test('an entry { rules, when } checks its rules only when the condition is true', async () => {
    const entry = { rules: 'required|maxLength:3', when: ({ valueOf }) => valueOf('public') === true };
    assert.equal(await check('', entry, { valueOf: () => false }), '');
    assert.equal(await check('abcd', entry, { valueOf: () => false }), '');
    assert.equal(await check('', entry, { valueOf: () => true }), 'This field is required.');
    const asyncEntry = { rules: 'email', when: async ({ value }) => value !== 'skip' };
    assert.equal(await check('skip', asyncEntry), '');
    assert.notEqual(await check('nope', asyncEntry), '');
    const { errors } = await v.validate({ dir3: 'x', public: false }, { dir3: entry });
    assert.deepEqual(errors, {});
  });

  test('returns the first error', async () => {
    assert.equal(await check('a', 'email|minLength:5'), 'Enter a valid email address.');
  });

  test('translates the messages', async () => {
    const es = new Validator({ language: 'es' });
    assert.equal(await es.validateValue('', 'required'), 'Este campo es obligatorio.');
    assert.equal(await es.validateValue('ab', 'minLength:3'), 'Introduce al menos 3 caracteres.');
  });

  test('uses the default language of @dile/ui (setDefaultLanguage) without its own language', async () => {
    const key = Symbol.for('dile.defaultLanguage');
    globalThis[key] = 'es';
    try {
      assert.equal(await new Validator().validateValue('', 'required'), 'Este campo es obligatorio.');
      assert.equal(await new Validator({ language: 'en' }).validateValue('', 'required'), 'This field is required.');
    } finally {
      delete globalThis[key];
    }
  });

  test('custom messages: schema item, field.rule, rule', async () => {
    const custom = new Validator({ language: 'en', messages: { 'email.required': 'Email please', minLength: 'Min {min}!' } });
    assert.equal(await custom.validateValue('', 'required', { name: 'email' }), 'Email please');
    assert.equal(await custom.validateValue('', 'required', { name: 'name' }), 'This field is required.');
    assert.equal(await custom.validateValue('a', 'minLength:2', { name: 'name' }), 'Min 2!');
    assert.equal(await custom.validateValue('a', [{ rule: 'minLength', params: [2], message: 'Item message' }]), 'Item message');
  });

  test('custom messages for array keys: items.N.rule, items.rule, items.*.rule', async () => {
    const custom = new Validator({ language: 'en', messages: { 'items.*.required': 'Any item', 'items.1.required': 'Second item' } });
    assert.equal(await custom.validateValue('', 'required', { name: 'items.0' }), 'Any item');
    assert.equal(await custom.validateValue('', 'required', { name: 'items.1' }), 'Second item');
    const byBase = new Validator({ language: 'en', messages: { 'items.required': 'Items needed' } });
    assert.equal(await byBase.validateValue('', 'required', { name: 'items.3' }), 'Items needed');
  });

  test('inline functions: true is valid, a string is the error, false the generic message', async () => {
    assert.equal(await check('a', [() => true]), '');
    assert.equal(await check('a', [() => 'Custom error']), 'Custom error');
    assert.equal(await check('a', [() => false]), 'This field is not valid.');
    assert.equal(await check('', [() => 'Never on empty']), '');
    assert.equal(await check('', [{ validate: () => 'Implicit', implicit: true }]), 'Implicit');
  });

  test('async rules', async () => {
    assert.equal(await check('taken', [async (value) => (value === 'taken' ? 'Already used' : true)]), 'Already used');
  });

  test('registered rules and messages, local rules first', async () => {
    registerRule('even', { validate: (value) => Number(value) % 2 === 0, message: { en: 'Must be even', es: 'Debe ser par' } });
    assert.equal(await check('3', 'even'), 'Must be even');
    assert.equal(await new Validator({ language: 'es' }).validateValue('3', 'even'), 'Debe ser par');
    registerMessages('fr', { required: 'Ce champ est obligatoire.' });
    assert.equal(await new Validator({ language: 'fr' }).validateValue('', 'required'), 'Ce champ est obligatoire.');
    assert.equal(await new Validator({ language: 'fr' }).validateValue('', 'email|required'), 'Ce champ est obligatoire.');
    const local = new Validator({ language: 'en', rules: { even: { validate: () => 'Local rule' } } });
    assert.equal(await local.validateValue('3', 'even'), 'Local rule');
  });

  test('throws with unknown rules', async () => {
    await assert.rejects(() => check('a', 'doesNotExist'), /Unknown rule "doesNotExist"/);
  });

  test('validates a data object against a schema', async () => {
    const result = await v.validate(
      { email: 'bad', password: 'abc', confirm: 'abd' },
      { email: 'required|email', password: 'required|minLength:3', confirm: 'same:password', name: 'required' },
    );
    assert.equal(result.valid, false);
    assert.deepEqual(result.errors, {
      email: 'Enter a valid email address.',
      confirm: 'This field must match password.',
      name: 'This field is required.',
    });
  });
});
