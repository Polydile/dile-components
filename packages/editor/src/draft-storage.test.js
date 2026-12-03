import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readDraft,
  writeDraft,
  removeDraft,
  draftStorageKey,
  generateDraftKey,
  isBlankDraft,
  sameDraftContent,
  formatDraftAge,
} from './draft-storage.js';

function createStorage() {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function throwingStorage() {
  const fail = () => { throw new Error('storage disabled'); };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test('writes and reads a draft', () => {
  const storage = createStorage();
  assert.equal(writeDraft('post', '# Hello', { storage, now: 1000 }), true);
  assert.deepEqual(readDraft('post', 0, { storage, now: 2000 }), { value: '# Hello', savedAt: 1000 });
});

test('stores drafts under a prefixed key with a format version', () => {
  const storage = createStorage();
  writeDraft('post', 'text', { storage, now: 1000 });
  assert.deepEqual(JSON.parse(storage.data.get(draftStorageKey('post'))), { v: 1, value: 'text', savedAt: 1000 });
});

test('returns null when there is no draft', () => {
  assert.equal(readDraft('missing', 0, { storage: createStorage() }), null);
});

test('discards and deletes expired drafts', () => {
  const storage = createStorage();
  writeDraft('post', 'old', { storage, now: 0 });
  assert.equal(readDraft('post', 1000, { storage, now: 1001 }), null);
  assert.equal(storage.data.size, 0);
});

test('keeps drafts that have not expired, and any draft when maxAge is 0', () => {
  const storage = createStorage();
  writeDraft('post', 'recent', { storage, now: 0 });
  assert.equal(readDraft('post', 1000, { storage, now: 1000 }).value, 'recent');
  assert.equal(readDraft('post', 0, { storage, now: 10 ** 12 }).value, 'recent');
});

test('deletes invalid entries', () => {
  const storage = createStorage();
  storage.setItem(draftStorageKey('a'), 'not json');
  storage.setItem(draftStorageKey('b'), JSON.stringify({ v: 99, value: 'x', savedAt: 1 }));
  assert.equal(readDraft('a', 0, { storage }), null);
  assert.equal(readDraft('b', 0, { storage }), null);
  assert.equal(storage.data.size, 0);
});

test('removes a draft', () => {
  const storage = createStorage();
  writeDraft('post', 'text', { storage });
  removeDraft('post', { storage });
  assert.equal(readDraft('post', 0, { storage }), null);
});

test('fails silently when storage throws', () => {
  const storage = throwingStorage();
  assert.equal(writeDraft('post', 'text', { storage }), false);
  assert.equal(readDraft('post', 0, { storage }), null);
  assert.doesNotThrow(() => removeDraft('post', { storage }));
});

test('generates keys from the page path and the field name', () => {
  assert.equal(generateDraftKey('/posts/new', 'body'), '/posts/new#body');
});

test('detects blank drafts', () => {
  assert.equal(isBlankDraft(''), true);
  assert.equal(isBlankDraft('  \n '), true);
  assert.equal(isBlankDraft(null), true);
  assert.equal(isBlankDraft('a'), false);
});

test('compares contents ignoring surrounding whitespace', () => {
  assert.equal(sameDraftContent('Hello\n', 'Hello'), true);
  assert.equal(sameDraftContent(null, ''), true);
  assert.equal(sameDraftContent('Hello', 'Bye'), false);
});

test('formats the age of a draft', () => {
  const now = 10 * 24 * 3600 * 1000;
  assert.equal(formatDraftAge(now - 10 * 1000, 'en', now), 'now');
  assert.equal(formatDraftAge(now - 5 * 60 * 1000, 'en', now), '5 minutes ago');
  assert.equal(formatDraftAge(now - 2 * 3600 * 1000, 'en', now), '2 hours ago');
  assert.equal(formatDraftAge(now - 3 * 24 * 3600 * 1000, 'en', now), '3 days ago');
  assert.equal(formatDraftAge(now - 5 * 60 * 1000, 'es', now), 'hace 5 minutos');
});
