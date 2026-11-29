import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRules } from './parseRules.js';

test('parses a string of rules with parameters', () => {
  assert.deepEqual(parseRules('required|email|maxLength:120|between:1, 10'), [
    { name: 'required', params: [] },
    { name: 'email', params: [] },
    { name: 'maxLength', params: ['120'] },
    { name: 'between', params: ['1', '10'] },
  ]);
});

test('keeps the whole expression of a pattern, commas included', () => {
  assert.deepEqual(parseRules('pattern:[a-z]{2,4}'), [{ name: 'pattern', params: ['[a-z]{2,4}'] }]);
});

test('normalizes array items: strings, arrays, functions and objects', () => {
  const fn = () => true;
  const regex = /^a$/;
  const result = parseRules(['required', 'minLength:3', ['pattern', regex], fn, { rule: 'max', params: [5], message: 'Too big' }]);
  assert.deepEqual(result[0], { name: 'required', params: [] });
  assert.deepEqual(result[1], { name: 'minLength', params: ['3'] });
  assert.deepEqual(result[2], { name: 'pattern', params: [regex] });
  assert.equal(result[3].validate, fn);
  assert.deepEqual(result[4], { name: 'max', params: [5], message: 'Too big' });
});

test('returns an empty list for empty rules', () => {
  assert.deepEqual(parseRules(''), []);
  assert.deepEqual(parseRules(null), []);
  assert.deepEqual(parseRules(undefined), []);
});

test('accepts the schema object form { rules, dependsOn }', () => {
  assert.deepEqual(parseRules({ rules: 'required|email', dependsOn: ['other'] }), [
    { name: 'required', params: [] },
    { name: 'email', params: [] },
  ]);
  assert.deepEqual(parseRules({ rules: [['maxLength', 3]] }), [{ name: 'maxLength', params: [3] }]);
  assert.deepEqual(parseRules({ rule: 'email', message: 'X' }), [{ name: 'email', params: [], message: 'X' }]);
});
