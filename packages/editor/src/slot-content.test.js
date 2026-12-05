import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeTextEntities, dedent } from './slot-content.js';

test('decodeTextEntities restores the characters innerHTML escapes', () => {
  assert.equal(decodeTextEntities('&gt; quote, a &lt; b &amp; c'), '> quote, a < b & c');
  assert.equal(decodeTextEntities('a&nbsp;b'), 'a b');
});

test('decodeTextEntities decodes only once', () => {
  // The source text was the literal "&lt;", serialized by innerHTML as "&amp;lt;"
  assert.equal(decodeTextEntities('&amp;lt;'), '&lt;');
});

test('decodeTextEntities keeps inline HTML elements', () => {
  assert.equal(decodeTextEntities('text <b>bold</b>'), 'text <b>bold</b>');
});

test('dedent removes the common indentation and the surrounding blank lines', () => {
  assert.equal(dedent('\n    # Title\n\n    * item\n      * nested\n  \n'), '# Title\n\n* item\n  * nested');
});

test('dedent keeps text with no common indentation', () => {
  assert.equal(dedent('# Title\n    code'), '# Title\n    code');
});

test('dedent normalizes line endings', () => {
  assert.equal(dedent('  a\r\n  b'), 'a\nb');
});

test('dedent of empty or blank text is an empty string', () => {
  assert.equal(dedent(''), '');
  assert.equal(dedent('  \n  '), '');
});
