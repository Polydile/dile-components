import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from './DileForm.js';

class RaceTestForm extends DileForm(LitElement) {
  render() {
    return html`<input name="name" />`;
  }
}

if (!customElements.get('race-test-form')) {
  customElements.define('race-test-form', RaceTestForm);
}

class ClearableField extends HTMLElement {
  constructor() {
    super();
    this.value = '';
    this.cleared = false;
  }
  clear() {
    this.cleared = true;
    this.value = '';
  }
}

if (!customElements.get('clearable-test-field')) {
  customElements.define('clearable-test-field', ClearableField);
}

class NullTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <input name="name" />
      <input name="email" />
      <clearable-test-field name="custom"></clearable-test-field>
    `;
  }
}

if (!customElements.get('null-test-form')) {
  customElements.define('null-test-form', NullTestForm);
}

describe('DileForm', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('applies setData after the first render is ready even when called immediately', async () => {
    const form = document.createElement('race-test-form');
    document.body.appendChild(form);

    form.setData({ name: 'Alice' });
    await form.updateComplete;

    expect(form.shadowRoot.querySelector('input').value).toBe('Alice');
  });

  it('clears fields whose key is null and ignores undefined keys', async () => {
    const form = document.createElement('null-test-form');
    document.body.appendChild(form);
    await form.setData({ name: 'Alice', email: 'alice@example.com', custom: 'x' });

    await form.setData({ name: null, custom: null });

    const inputs = form.shadowRoot.querySelectorAll('input');
    const custom = form.shadowRoot.querySelector('clearable-test-field');
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('alice@example.com');
    expect(custom.cleared).toBe(true);
    expect(custom.value).toBe('');
  });
});

// ---- Validation ----

import '../../../components/input/input.js';
import '../../../components/checkbox/checkbox.js';

class SelfValidatingField extends HTMLElement {
  constructor() {
    super();
    this.value = '';
    this.ownError = '';
  }
  getValidationError({ messages } = {}) {
    this.receivedMessages = messages;
    return this.ownError;
  }
}

if (!customElements.get('self-validating-test-field')) {
  customElements.define('self-validating-test-field', SelfValidatingField);
}

class ValidationTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-input name="name" label="Name" required></dile-input>
      <dile-input name="nickname" label="Nickname"></dile-input>
      <dile-checkbox name="terms" required>I accept</dile-checkbox>
      <input name="native" required />
      <self-validating-test-field name="own"></self-validating-test-field>
      <dile-input name="disabledField" required disabled></dile-input>
      <dile-input name="readonlyField" required readonly></dile-input>
      <dile-input name="items[]" required></dile-input>
      <dile-input name="items[]" required></dile-input>
    `;
  }
}

if (!customElements.get('validation-test-form')) {
  customElements.define('validation-test-form', ValidationTestForm);
}

describe('DileForm validation', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('lang');
  });

  async function renderForm() {
    const form = document.createElement('validation-test-form');
    document.body.appendChild(form);
    await form.updateComplete;
    return form;
  }

  function field(form, name) {
    return form.shadowRoot.querySelector(`[name="${name}"]`);
  }

  async function fillValid(form) {
    await form.setData({ name: 'Alice', terms: true, native: 'x', items: ['a', 'b'] });
  }

  it('reports required fields that are empty, with the shape of showErrors()', async () => {
    const form = await renderForm();
    const { valid, errors } = await form.validate();
    expect(valid).toBe(false);
    expect(errors).toEqual({
      name: 'This field is required.',
      terms: 'This field is required.',
      native: 'This field is required.',
      'items.0': 'This field is required.',
      'items.1': 'This field is required.',
    });
  });

  it('skips disabled and readonly fields', async () => {
    const form = await renderForm();
    const { errors } = await form.validate();
    expect(errors.disabledField).toBeUndefined();
    expect(errors.readonlyField).toBeUndefined();
  });

  it('treats whitespace-only strings as empty and an unchecked checkbox as empty', async () => {
    const form = await renderForm();
    await fillValid(form);
    await form.setData({ name: '   ', terms: false });
    const { errors } = await form.validate();
    expect(Object.keys(errors).sort()).toEqual(['name', 'terms']);
  });

  it('is valid when the required fields are filled', async () => {
    const form = await renderForm();
    await fillValid(form);
    expect(await form.validate()).toEqual({ valid: true, errors: {} });
  });

  it('shows the errors in the fields, clears the previous ones and focuses the first invalid field', async () => {
    const form = await renderForm();
    form.showError('nickname', 'Server error');
    await form.validate();
    const name = field(form, 'name');
    await name.updateComplete;
    expect(name.errored).toBe(true);
    expect(name.message).toBe('This field is required.');
    expect(field(form, 'nickname').errored).toBe(false);
    expect(name.shadowRoot.activeElement).toBe(name.shadowRoot.querySelector('input'));
  });

  it('focuses fields without their own focus method, like dile-checkbox', async () => {
    const form = await renderForm();
    await fillValid(form);
    await form.setData({ terms: false });
    await form.validate();
    const terms = field(form, 'terms');
    expect(terms.shadowRoot.activeElement).toBe(terms.shadowRoot.querySelector('[role="checkbox"]'));
  });

  it('does not touch the UI with showErrors: false', async () => {
    const form = await renderForm();
    const { valid } = await form.validate({ showErrors: false });
    expect(valid).toBe(false);
    expect(field(form, 'name').errored).toBeFalsy();
  });

  it("uses the field's own getValidationError() after the required check", async () => {
    const form = await renderForm();
    await fillValid(form);
    field(form, 'own').ownError = 'Own error';
    expect((await form.validate()).errors).toEqual({ own: 'Own error' });
  });

  it("gives the field's own validation the messages of the form for that field, by reason", async () => {
    const form = await renderForm();
    await fillValid(form);
    form.validationMessages = {
      'own.tooLate': 'Too late for the form.',
      'own.required': 'Own is required.',
      'own.deep.key': 'Not a reason.',
      'other.tooLate': 'Not for this field.',
      tooLate: 'Generic, not for the field.',
    };
    await form.validate();
    expect(field(form, 'own').receivedMessages).toEqual({
      tooLate: 'Too late for the form.',
      required: 'Own is required.',
    });
  });

  it('getFieldOwnMessages() resolves array keys, most specific first', async () => {
    const form = await renderForm();
    form.validationMessages = {
      'items.*.tooLate': 'Any item.',
      'items.0.tooLate': 'First item.',
      'items.early': 'Items early.',
    };
    expect(form.getFieldOwnMessages('items.0')).toEqual({ tooLate: 'First item.', early: 'Items early.' });
    expect(form.getFieldOwnMessages('items.1')).toEqual({ tooLate: 'Any item.', early: 'Items early.' });
  });

  it('asks the installed validator only when the field has no previous error', async () => {
    const form = await renderForm();
    await fillValid(form);
    const asked = [];
    form.validator = {
      validateField(node, { name }) {
        asked.push(name);
        return name === 'nickname' ? 'Rule error' : '';
      },
    };
    await form.setData({ name: '' });
    const { errors } = await form.validate();
    expect(errors).toEqual({ name: 'This field is required.', nickname: 'Rule error' });
    expect(asked).not.toContain('name');
  });

  it('dispatches dile-form-validated with the result', async () => {
    const form = await renderForm();
    let detail = null;
    form.addEventListener('dile-form-validated', (e) => { detail = e.detail; });
    await form.validate();
    expect(detail.valid).toBe(false);
    expect(detail.errors.name).toBe('This field is required.');
  });

  it('always returns a valid result with novalidate', async () => {
    const form = await renderForm();
    form.novalidate = true;
    expect(await form.validate()).toEqual({ valid: true, errors: {} });
  });

  it('translates the messages and accepts custom ones', async () => {
    const form = await renderForm();
    document.documentElement.lang = 'es';
    expect((await form.validate()).errors.name).toBe('Este campo es obligatorio.');
    form.language = 'en';
    expect((await form.validate()).errors.name).toBe('This field is required.');
    form.validationMessages = { required: 'Mandatory' };
    expect((await form.validate()).errors.name).toBe('Mandatory');
  });

  it('uses per-field messages for the required attribute, before the per-rule one', async () => {
    const form = await renderForm();
    form.language = 'en';
    form.validationMessages = { 'name.required': 'Name is mandatory', required: 'Mandatory' };
    const { errors } = await form.validate();
    expect(errors.name).toBe('Name is mandatory');
    expect(errors.terms).toBe('Mandatory');
    expect(await form.validateField('name')).toBe('Name is mandatory');
  });

  it('uses items.required and items.*.required for array fields, and replaces {label}', async () => {
    const form = await renderForm();
    form.language = 'en';
    form.validationMessages = { 'items.*.required': 'Fill every item', 'name.required': '{label} is mandatory' };
    let { errors } = await form.validate();
    expect(errors['items.0']).toBe('Fill every item');
    expect(errors['items.1']).toBe('Fill every item');
    expect(errors.name).toBe('Name is mandatory');
    form.validationMessages = { 'items.required': 'Items needed', 'items.1.required': 'Second item needed' };
    ({ errors } = await form.validate());
    expect(errors['items.0']).toBe('Items needed');
    expect(errors['items.1']).toBe('Second item needed');
  });

  it('validates a single field with validateField(), showing and clearing its error', async () => {
    const form = await renderForm();
    expect(await form.validateField('name')).toBe('This field is required.');
    expect(field(form, 'name').errored).toBe(true);
    await form.setData({ name: 'Alice' });
    expect(await form.validateField('name')).toBe('');
    expect(field(form, 'name').errored).toBe(false);
    expect(await form.validateField('items.1')).toBe('This field is required.');
  });

  it('shows the first message when an error is an array (server errors)', async () => {
    const form = await renderForm();
    form.showErrors({ name: ['Too short.', 'Not allowed.'], nickname: 'Taken.', 'items.1': ['Wrong item.'] });
    expect(field(form, 'name').message).toBe('Too short.');
    expect(field(form, 'name').errored).toBe(true);
    expect(field(form, 'nickname').message).toBe('Taken.');
    expect(form.shadowRoot.querySelectorAll('[name="items[]"]')[1].message).toBe('Wrong item.');
  });
});

class HiddenFieldsTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-input name="visible" required></dile-input>
      <div style="display: none">
        <dile-input name="hidden" required></dile-input>
      </div>
    `;
  }
}

if (!customElements.get('hidden-fields-test-form')) {
  customElements.define('hidden-fields-test-form', HiddenFieldsTestForm);
}

describe('DileForm hidden fields', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  async function renderForm(skipHidden) {
    const form = document.createElement('hidden-fields-test-form');
    form.toggleAttribute('skip-hidden', skipHidden);
    document.body.appendChild(form);
    await form.updateComplete;
    return form;
  }

  it('validates hidden fields by default and warns when the first invalid one is hidden', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = await renderForm(false);
    await form.setData({ visible: 'x' });
    const { errors } = await form.validate();
    expect(errors).toEqual({ hidden: 'This field is required.' });
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0][0]).toContain('"hidden"');
  });

  it('skips the fields the user cannot see with skip-hidden', async () => {
    const form = await renderForm(true);
    expect(form.skipHidden).toBe(true);
    const { errors } = await form.validate();
    expect(errors).toEqual({ visible: 'This field is required.' });
  });

  it('shows the help text in message again when the error is cleared', async () => {
    const form = await renderForm(false);
    const visible = form.shadowRoot.querySelector('[name="visible"]');
    visible.message = 'Your public name.';
    form.showError('visible', 'Too short.');
    expect(visible.message).toBe('Too short.');
    form.showError('visible', 'Still too short.');
    form.clearErrors();
    expect(visible.message).toBe('Your public name.');
    form.showError('visible', 'Too short.');
    await form.validateField('visible');
    expect(visible.errored).toBe(true);
    await form.setData({ visible: 'Ana' });
    await form.validateField('visible');
    expect(visible.errored).toBe(false);
    expect(visible.message).toBe('Your public name.');
  });

  it('keeps the help text of the valid fields when validate() runs', async () => {
    const form = await renderForm(false);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const visible = form.shadowRoot.querySelector('[name="visible"]');
    visible.message = 'Your public name.';
    await form.setData({ visible: 'Ana' });
    await form.validate();
    await form.validate();
    expect(visible.errored).toBeFalsy();
    expect(visible.message).toBe('Your public name.');
  });

  it('restores the help text when an error shown by validate() is fixed', async () => {
    const form = await renderForm(true);
    const visible = form.shadowRoot.querySelector('[name="visible"]');
    visible.message = 'Your public name.';
    await form.validate();
    expect(visible.errored).toBe(true);
    await form.setData({ visible: 'Ana' });
    await form.validateField('visible');
    expect(visible.errored).toBe(false);
    expect(visible.message).toBe('Your public name.');
    visible.message = 'Your public name.';
    await form.setData({ visible: '' });
    await form.validate();
    await form.setData({ visible: 'Ana' });
    await form.validate();
    expect(visible.message).toBe('Your public name.');
  });

  it('does not touch the message of a valid field when validateField() runs', async () => {
    const form = await renderForm(false);
    const visible = form.shadowRoot.querySelector('[name="visible"]');
    visible.message = 'Your public name.';
    await form.setData({ visible: 'Ana' });
    await form.validateField('visible');
    expect(visible.message).toBe('Your public name.');
  });
});

describe('DileForm errors of the elements of an array', () => {
  class ArrayErrorsForm extends DileForm(LitElement) {
    render() {
      return html`
        <clearable-test-field name="languages"></clearable-test-field>
        <clearable-test-field name="items[]"></clearable-test-field>
        <clearable-test-field name="items[]"></clearable-test-field>
      `;
    }
  }
  customElements.define('array-errors-form', ArrayErrorsForm);

  const renderArrayForm = async () => {
    const form = document.createElement('array-errors-form');
    document.body.append(form);
    await form.updateComplete;
    const [languages, ...items] = form.shadowRoot.querySelectorAll('[name]');
    return { form, languages, items };
  };

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('shows them in the field when its value is the array', async () => {
    const { form, languages } = await renderArrayForm();
    languages.message = 'Help';
    expect(form.showError('languages.1', ['Not valid', 'Other'])).toBe(languages);
    expect(languages.errored).toBe(true);
    expect(languages.message).toBe('Not valid');
    form.clearErrors();
    expect(languages.errored).toBe(false);
    expect(languages.message).toBe('Help');
  });

  it('shows the first one, or the error of the whole field', async () => {
    const { form, languages } = await renderArrayForm();
    const reveal = vi.fn();
    languages.addEventListener('dile-reveal', reveal);
    form.showErrors({ 'languages.0': 'First', 'languages.2': 'Second' });
    expect(languages.message).toBe('First');
    expect(reveal).toHaveBeenCalledTimes(1);
    form.showErrors({ 'languages.0': 'First', languages: 'Too many' });
    expect(languages.message).toBe('Too many');
    form.showErrors({ languages: 'Too many', 'languages.0': 'First' });
    expect(languages.message).toBe('Too many');
  });

  it('replaces an error shown before', async () => {
    const { form, languages } = await renderArrayForm();
    form.showErrors({ languages: 'Old' });
    form.showErrors({ 'languages.0': 'New' });
    expect(languages.message).toBe('New');
  });

  it('still shows them in each field with items[], and warns about the ones without field', async () => {
    const { form, items } = await renderArrayForm();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    form.showErrors({ 'items.0': 'A', 'items.1': 'B' });
    expect(items.map((item) => item.message)).toEqual(['A', 'B']);
    expect(warn).not.toHaveBeenCalled();
    form.showErrors({ 'items.2': 'C', 'other.0': 'D' });
    expect(items.map((item) => item.message)).toEqual(['A', 'B']);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
