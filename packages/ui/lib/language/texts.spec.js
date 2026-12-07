import { describe, it, expect, afterEach } from 'vitest';
import { DILE_TEXTS, dileText } from './texts.js';
import { setDefaultLanguage } from './language.js';

describe('dileText', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDefaultLanguage(null);
    document.documentElement.removeAttribute('lang');
    delete DILE_TEXTS.fr;
  });

  it('returns the English text by default', () => {
    const el = document.createElement('div');
    document.body.append(el);
    expect(dileText(el, 'confirm.cancel')).toBe('Cancel');
  });

  it('follows the closest lang attribute, then setDefaultLanguage(), then the document', () => {
    document.body.innerHTML = '<section lang="es"><div id="inner"></div></section><div id="outer"></div>';
    expect(dileText(document.getElementById('inner'), 'confirm.cancel')).toBe('Cancelar');

    const outer = document.getElementById('outer');
    setDefaultLanguage('es');
    expect(dileText(outer, 'confirm.cancel')).toBe('Cancelar');
    setDefaultLanguage(null);

    document.documentElement.setAttribute('lang', 'es-ES');
    expect(dileText(outer, 'confirm.cancel')).toBe('Cancelar');
  });

  it('gives priority to an explicit language', () => {
    document.body.innerHTML = '<div lang="es" id="el"></div>';
    expect(dileText(document.getElementById('el'), 'confirm.cancel', undefined, 'en')).toBe('Cancel');
  });

  it('falls back to English for unknown languages and keys, and to the key', () => {
    document.body.innerHTML = '<div lang="it" id="el"></div>';
    const el = document.getElementById('el');
    expect(dileText(el, 'confirm.cancel')).toBe('Cancel');
    DILE_TEXTS.fr = { 'confirm.accept': 'Accepter' };
    el.setAttribute('lang', 'fr');
    expect(dileText(el, 'confirm.accept')).toBe('Accepter');
    expect(dileText(el, 'confirm.cancel')).toBe('Cancel');
    expect(dileText(el, 'unknown.key')).toBe('unknown.key');
  });

  it('replaces the placeholders with the params', () => {
    const el = document.createElement('div');
    document.body.append(el);
    expect(dileText(el, 'confirmText.wrongText', { text: 'DELETE' })).toBe('You must type "DELETE" in uppercase letters');
  });

  it('has the same keys in every bundled language', () => {
    expect(Object.keys(DILE_TEXTS.es).sort()).toEqual(Object.keys(DILE_TEXTS.en).sort());
  });
});
