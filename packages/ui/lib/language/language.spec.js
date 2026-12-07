import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '../../mixins/form/index.js';
import { resolveLanguage, resolveLanguageCode, setDefaultLanguage, getDefaultLanguage } from './language.js';
import '../../components/input/input.js';
import '../../components/input/input-money.js';
import '../../components/time-picker/time-picker.js';

class LanguageTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-input name="name" label="Name" required></dile-input>
      <dile-input-money name="price" label="Price"></dile-input-money>
      <dile-time-picker name="time" label="Time"></dile-time-picker>
    `;
  }
}
if (!customElements.get('language-test-form')) {
  customElements.define('language-test-form', LanguageTestForm);
}

async function mount(markup) {
  const container = document.createElement('div');
  container.innerHTML = markup;
  document.body.append(container);
  const el = container.firstElementChild;
  await el.updateComplete;
  return el;
}

describe('resolveLanguage', () => {
  let documentLang;

  beforeEach(() => {
    documentLang = document.documentElement.lang;
    document.documentElement.lang = '';
  });

  afterEach(() => {
    document.documentElement.lang = documentLang;
    setDefaultLanguage(null);
    document.body.innerHTML = '';
  });

  it('uses the explicit language first', async () => {
    const el = await mount('<div lang="fr"><span></span></div>');
    expect(resolveLanguage(el.firstElementChild, 'es-ES')).toBe('es-ES');
  });

  it('uses the closest lang attribute', async () => {
    const el = await mount('<div lang="fr"><section lang="es"><span></span></section></div>');
    expect(resolveLanguage(el.querySelector('span'))).toBe('es');
  });

  it('crosses shadow roots up to the language of the DileForm', async () => {
    const form = await mount('<language-test-form language="es"></language-test-form>');
    const field = form.shadowRoot.querySelector('dile-input');
    expect(resolveLanguage(field)).toBe('es');
  });

  it('uses the default language before the document language', async () => {
    document.documentElement.lang = 'fr';
    const el = await mount('<div><span></span></div>');
    expect(resolveLanguageCode(el)).toBe('fr');
    setDefaultLanguage('es');
    expect(getDefaultLanguage()).toBe('es');
    expect(resolveLanguageCode(el)).toBe('es');
  });

  it('falls back to English', async () => {
    const el = await mount('<div></div>');
    expect(resolveLanguage(el)).toBe('en');
  });

  it('accepts another fallback', async () => {
    const el = await mount('<div></div>');
    expect(resolveLanguage(el, undefined, 'en-GB')).toBe('en-GB');
  });
});

describe('validation messages in the language of the form', () => {
  let documentLang;

  beforeEach(() => {
    documentLang = document.documentElement.lang;
    document.documentElement.lang = '';
  });

  afterEach(() => {
    document.documentElement.lang = documentLang;
    setDefaultLanguage(null);
    document.body.innerHTML = '';
  });

  async function invalidForm(markup) {
    const form = await mount(markup);
    const money = form.shadowRoot.querySelector('dile-input-money');
    money.value = 'abc';
    const time = form.shadowRoot.querySelector('dile-time-picker');
    time.value = '99:99';
    await money.updateComplete;
    await time.updateComplete;
    return form;
  }

  it('the required message and the fields own errors follow the language of the form', async () => {
    const form = await invalidForm('<language-test-form language="es"></language-test-form>');

    const { errors } = await form.validate({ focus: false });

    expect(errors.name).toBe('Este campo es obligatorio.');
    expect(errors.price).toBe('Introduce un importe válido.');
    expect(errors.time).toMatch(/^Introduce una hora válida/);
  });

  it('setDefaultLanguage() applies to forms without language', async () => {
    setDefaultLanguage('es');
    const form = await invalidForm('<language-test-form></language-test-form>');

    const { errors } = await form.validate({ focus: false });

    expect(errors.name).toBe('Este campo es obligatorio.');
    expect(errors.price).toBe('Introduce un importe válido.');
  });

  it('without any language the messages are in English', async () => {
    const form = await invalidForm('<language-test-form></language-test-form>');

    const { errors } = await form.validate({ focus: false });

    expect(errors.name).toBe('This field is required.');
  });
});
