import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSafeUrl } from './url-utils.js';

test('allows http, https, mailto and tel links', () => {
  assert.equal(isSafeUrl('https://example.com'), true);
  assert.equal(isSafeUrl('http://example.com/a?b=c#d'), true);
  assert.equal(isSafeUrl('mailto:someone@example.com'), true);
  assert.equal(isSafeUrl('tel:+34600000000'), true);
});

test('allows relative URLs, anchors and URLs without a scheme', () => {
  assert.equal(isSafeUrl('/docs/page'), true);
  assert.equal(isSafeUrl('../page.html'), true);
  assert.equal(isSafeUrl('#section'), true);
  assert.equal(isSafeUrl('?page=2'), true);
  assert.equal(isSafeUrl('example.com'), true);
  assert.equal(isSafeUrl('//cdn.example.com/a.png'), true);
});

test('rejects javascript, vbscript, data and file URLs', () => {
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('file:///etc/passwd'), false);
});

test('rejects obfuscated javascript URLs', () => {
  assert.equal(isSafeUrl('JaVaScRiPt:alert(1)'), false);
  assert.equal(isSafeUrl('  javascript:alert(1)'), false);
  assert.equal(isSafeUrl('java\nscript:alert(1)'), false);
  assert.equal(isSafeUrl('java\tscript:alert(1)'), false);
  assert.equal(isSafeUrl('\u0001javascript:alert(1)'), false);
});

test('rejects empty values and non strings', () => {
  assert.equal(isSafeUrl(''), false);
  assert.equal(isSafeUrl('   '), false);
  assert.equal(isSafeUrl(null), false);
  assert.equal(isSafeUrl(undefined), false);
});

test('images allow raster data URLs and blob URLs, not SVG data URLs', () => {
  assert.equal(isSafeUrl('data:image/png;base64,AAAA', { image: true }), true);
  assert.equal(isSafeUrl('data:image/jpeg;base64,AAAA', { image: true }), true);
  assert.equal(isSafeUrl('blob:https://example.com/1234', { image: true }), true);
  assert.equal(isSafeUrl('data:image/svg+xml;base64,AAAA', { image: true }), false);
  assert.equal(isSafeUrl('javascript:alert(1)', { image: true }), false);
  assert.equal(isSafeUrl('data:image/png;base64,AAAA'), false);
  assert.equal(isSafeUrl('mailto:a@example.com', { image: true }), false);
});
