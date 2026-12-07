import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileI18nMixin } from './DileI18nMixin.js';
import { TranslationService } from './TranslationService.js';
import { setDefaultLanguage } from '../../lib/language/language.js';

class FakeTranslationService extends TranslationService {
  async importLanguage(language) {
    if (language === 'en') return { translations: { hello: 'Hello' } };
    if (language === 'es') return { translations: { hello: 'Hola' } };
    throw new Error('Not found');
  }
  async importFallback() {
    return { translations: { hello: 'Hello' } };
  }
}

class I18nTestElement extends DileI18nMixin(new FakeTranslationService())(LitElement) {
  render() {
    return html`<p>${this.translations.hello}</p>`;
  }
}
customElements.define('i18n-test-element', I18nTestElement);

async function settle(el) {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
}

describe('DileI18nMixin', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDefaultLanguage(null);
    document.documentElement.removeAttribute('lang');
  });

  it('loads English when no language is set anywhere', async () => {
    document.body.innerHTML = '<i18n-test-element></i18n-test-element>';
    const el = document.body.querySelector('i18n-test-element');
    await settle(el);
    expect(el.language).toBeUndefined();
    expect(el.resolvedLanguage).toBe('en');
    expect(el.translations.hello).toBe('Hello');
  });

  it('follows setDefaultLanguage(), a lang attribute and the document', async () => {
    setDefaultLanguage('es');
    document.body.innerHTML = '<i18n-test-element></i18n-test-element>';
    let el = document.body.querySelector('i18n-test-element');
    await settle(el);
    expect(el.translations.hello).toBe('Hola');
    setDefaultLanguage(null);

    document.body.innerHTML = '<div lang="es"><i18n-test-element></i18n-test-element></div>';
    el = document.body.querySelector('i18n-test-element');
    await settle(el);
    expect(el.translations.hello).toBe('Hola');

    document.documentElement.setAttribute('lang', 'es');
    document.body.innerHTML = '<i18n-test-element></i18n-test-element>';
    el = document.body.querySelector('i18n-test-element');
    await settle(el);
    expect(el.translations.hello).toBe('Hola');
  });

  it('gives priority to the language property and reloads when it changes', async () => {
    document.body.innerHTML = '<div lang="es"><i18n-test-element language="en"></i18n-test-element></div>';
    const el = document.body.querySelector('i18n-test-element');
    await settle(el);
    expect(el.translations.hello).toBe('Hello');

    el.language = 'es';
    await settle(el);
    expect(el.translations.hello).toBe('Hola');
    expect(el.shadowRoot.querySelector('p').textContent).toBe('Hola');
  });
});
