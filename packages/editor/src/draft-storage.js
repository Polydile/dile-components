/**
 * Framework-agnostic helpers to keep dile-editor drafts in localStorage.
 *
 * Every storage access is wrapped in try/catch: when storage is not available
 * (disabled, private mode, quota exceeded, sandboxed iframe) the helpers fail
 * silently and the editor keeps working without drafts.
 */

export const DRAFT_KEY_PREFIX = 'dile-editor-draft:';
const FORMAT_VERSION = 1;

function getStorage(storage) {
  if (storage) {
    return storage;
  }
  try {
    return globalThis.localStorage ?? null;
  } catch (error) {
    return null;
  }
}

export function draftStorageKey(key) {
  return DRAFT_KEY_PREFIX + key;
}

/** Key used by the `draft` shortcut: the page path plus the editor name or id */
export function generateDraftKey(pathname, fieldName) {
  return `${pathname}#${fieldName}`;
}

/** Drafts made only of whitespace are not worth keeping */
export function isBlankDraft(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

/** Compares two markdown values ignoring surrounding whitespace */
export function sameDraftContent(a, b) {
  return String(a ?? '').trim() === String(b ?? '').trim();
}

/**
 * Reads a draft. Returns `{ value, savedAt }` or `null`.
 * Drafts older than `maxAgeMs` (when greater than 0) and invalid entries are deleted.
 */
export function readDraft(key, maxAgeMs = 0, { storage, now = Date.now() } = {}) {
  const store = getStorage(storage);
  if (!store) {
    return null;
  }
  try {
    const raw = store.getItem(draftStorageKey(key));
    if (raw === null) {
      return null;
    }
    const data = JSON.parse(raw);
    const isValid = data
      && data.v === FORMAT_VERSION
      && typeof data.value === 'string'
      && typeof data.savedAt === 'number';
    if (!isValid || (maxAgeMs > 0 && now - data.savedAt > maxAgeMs)) {
      store.removeItem(draftStorageKey(key));
      return null;
    }
    return { value: data.value, savedAt: data.savedAt };
  } catch (error) {
    removeDraft(key, { storage: store });
    return null;
  }
}

/** Stores a draft. Returns `true` when it was saved */
export function writeDraft(key, value, { storage, now = Date.now() } = {}) {
  const store = getStorage(storage);
  if (!store) {
    return false;
  }
  try {
    store.setItem(draftStorageKey(key), JSON.stringify({ v: FORMAT_VERSION, value, savedAt: now }));
    return true;
  } catch (error) {
    return false;
  }
}

export function removeDraft(key, { storage } = {}) {
  const store = getStorage(storage);
  if (!store) {
    return;
  }
  try {
    store.removeItem(draftStorageKey(key));
  } catch (error) {
    // Storage not available: nothing to remove
  }
}

/** Relative age of a draft, like "5 minutes ago" or "hace 5 minutos" */
export function formatDraftAge(savedAt, language = 'en', now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - savedAt) / 1000));
  let rtf;
  try {
    rtf = new Intl.RelativeTimeFormat(language, { numeric: 'auto' });
  } catch (error) {
    rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  }
  if (seconds < 45) {
    return rtf.format(0, 'second');
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return rtf.format(-minutes, 'minute');
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return rtf.format(-hours, 'hour');
  }
  return rtf.format(-Math.round(hours / 24), 'day');
}
