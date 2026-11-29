import { describe, it, expect, afterEach } from 'vitest';
import '../../../components/input/input.js';
import '../../../components/textarea/textarea.js';
import '../../../components/checkbox/checkbox.js';
import '../../../components/select/select-boolean.js';
import '../../../components/time-picker/time-picker.js';

async function renderForm(markup) {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.appendChild(form);
  const fields = [...form.querySelectorAll('*')].filter(el => el.updateComplete);
  await Promise.all(fields.map(el => el.updateComplete));
  return form;
}

async function settle(el) {
  await el.updateComplete;
  await el.updateComplete;
}

describe('DileNativeValidity', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('marks a required empty field as valueMissing and blocks the native form', async () => {
    const form = await renderForm('<dile-input name="name" label="Name" required></dile-input>');
    const input = form.querySelector('dile-input');
    expect(input.willValidate).toBe(true);
    expect(input.validity.valueMissing).toBe(true);
    expect(input.validationMessage).toBe('This field is required.');
    expect(form.checkValidity()).toBe(false);
    expect(input.matches(':invalid')).toBe(true);
  });

  it('becomes valid when the field gets a value', async () => {
    const form = await renderForm('<dile-input name="name" required></dile-input>');
    const input = form.querySelector('dile-input');
    input.value = 'Ana';
    await settle(input);
    expect(input.validity.valid).toBe(true);
    expect(input.checkValidity()).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });

  it('treats whitespace-only text as empty, like DileForm', async () => {
    const form = await renderForm('<dile-input name="name" value="   " required></dile-input>');
    expect(form.querySelector('dile-input').validity.valueMissing).toBe(true);
  });

  it('fields without required are valid', async () => {
    const form = await renderForm('<dile-input name="name"></dile-input><dile-textarea name="text"></dile-textarea>');
    expect(form.checkValidity()).toBe(true);
  });

  it('updates the validity when required changes', async () => {
    const form = await renderForm('<dile-textarea name="text"></dile-textarea>');
    const textarea = form.querySelector('dile-textarea');
    expect(textarea.validity.valid).toBe(true);
    textarea.required = true;
    await settle(textarea);
    expect(textarea.validity.valueMissing).toBe(true);
  });

  it('uses the language of the closest lang attribute', async () => {
    const form = await renderForm('<div lang="es"><dile-input name="name" required></dile-input></div>');
    expect(form.querySelector('dile-input').validationMessage).toBe('Este campo es obligatorio.');
  });

  it('skips disabled and readonly fields', async () => {
    const form = await renderForm(`
      <dile-input name="a" required disabled></dile-input>
      <dile-input name="b" required readonly></dile-input>
    `);
    expect(form.checkValidity()).toBe(true);
  });

  it('skips fields inside a disabled fieldset', async () => {
    const form = await renderForm('<fieldset disabled><dile-input name="a" required></dile-input></fieldset>');
    expect(form.querySelector('dile-input').willValidate).toBe(false);
    expect(form.checkValidity()).toBe(true);
  });

  it('dispatches the invalid event on checkValidity()', async () => {
    const form = await renderForm('<dile-input name="name" required></dile-input>');
    const input = form.querySelector('dile-input');
    let invalidEvents = 0;
    input.addEventListener('invalid', () => invalidEvents++);
    expect(input.checkValidity()).toBe(false);
    expect(invalidEvents).toBe(1);
  });

  it('supports setCustomValidity()', async () => {
    const form = await renderForm('<dile-input name="name" value="Ana"></dile-input>');
    const input = form.querySelector('dile-input');
    input.setCustomValidity('Name already taken');
    expect(input.validity.customError).toBe(true);
    expect(input.validationMessage).toBe('Name already taken');
    input.setCustomValidity('');
    expect(input.validity.valid).toBe(true);
  });

  it('a required checkbox must be checked', async () => {
    const form = await renderForm('<dile-checkbox name="terms" required>I accept</dile-checkbox>');
    const checkbox = form.querySelector('dile-checkbox');
    expect(checkbox.validity.valueMissing).toBe(true);
    checkbox.checked = true;
    await settle(checkbox);
    expect(checkbox.validity.valid).toBe(true);
  });

  it('dile-select-boolean treats false as a value', async () => {
    const form = await renderForm('<dile-select-boolean name="active" required></dile-select-boolean>');
    const select = form.querySelector('dile-select-boolean');
    expect(select.validity.valid).toBe(true);
    select.value = null;
    await settle(select);
    expect(select.validity.valueMissing).toBe(true);
  });

  it('uses the own validation of the field as customError', async () => {
    const form = await renderForm('<dile-time-picker name="time" label="Time"></dile-time-picker>');
    const picker = form.querySelector('dile-time-picker');
    picker.value = 'not a time';
    await settle(picker);
    expect(picker.validity.customError).toBe(true);
    expect(picker.validationMessage).toBe(picker.getValidationError());
    picker.value = '10:30';
    await settle(picker);
    expect(picker.validity.valid).toBe(true);
  });

  it('valueMissing wins over the own validation and does not get overwritten by validate()', async () => {
    const form = await renderForm('<dile-time-picker name="time" required></dile-time-picker>');
    const picker = form.querySelector('dile-time-picker');
    picker.validate();
    expect(picker.validity.valueMissing).toBe(true);
  });

  it('restores the validity when the form is reset', async () => {
    const form = await renderForm('<dile-input name="name" value="Ana" required></dile-input>');
    const input = form.querySelector('dile-input');
    input.value = '';
    await settle(input);
    expect(input.validity.valueMissing).toBe(true);
    form.reset();
    await settle(input);
    expect(input.validity.valid).toBe(true);
  });

  it('the native submit is blocked while a field is invalid', async () => {
    const form = await renderForm('<dile-input name="name" required></dile-input>');
    let submitted = false;
    form.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
    form.requestSubmit();
    expect(submitted).toBe(false);
    form.querySelector('dile-input').value = 'Ana';
    await settle(form.querySelector('dile-input'));
    form.requestSubmit();
    expect(submitted).toBe(true);
  });

  it('novalidate on the form lets it submit', async () => {
    const form = await renderForm('<dile-input name="name" required></dile-input>');
    form.noValidate = true;
    let submitted = false;
    form.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
    form.requestSubmit();
    expect(submitted).toBe(true);
  });
});

describe('DileNativeValidity user-invalid state', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInputForm(markup = '<dile-input name="name" required></dile-input>') {
    const form = document.createElement('form');
    form.innerHTML = markup;
    document.body.appendChild(form);
    const input = form.querySelector('dile-input');
    await input.updateComplete;
    return { form, input };
  }

  const leave = (input) => input.shadowRoot.querySelector('input')
    .dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true, relatedTarget: document.body }));

  it('is not set until the user leaves the field', async () => {
    const { input } = await renderInputForm();
    expect(input.hasAttribute('user-invalid')).toBe(false);
    leave(input);
    expect(input.userInvalid).toBe(true);
    expect(input.hasAttribute('user-invalid')).toBe(true);
    expect(input.matches(':state(user-invalid)')).toBe(true);
  });

  it('is set after a submit attempt', async () => {
    const { form, input } = await renderInputForm();
    form.requestSubmit();
    expect(input.hasAttribute('user-invalid')).toBe(true);
  });

  it('is removed when the value becomes valid, and on form reset', async () => {
    const { form, input } = await renderInputForm();
    leave(input);
    input.value = 'Ana';
    await input.updateComplete;
    expect(input.hasAttribute('user-invalid')).toBe(false);
    input.value = '';
    await input.updateComplete;
    expect(input.hasAttribute('user-invalid')).toBe(true);
    form.reset();
    await input.updateComplete;
    expect(input.hasAttribute('user-invalid')).toBe(false);
  });

  it('is not set for valid fields', async () => {
    const { input } = await renderInputForm('<dile-input name="name"></dile-input>');
    leave(input);
    expect(input.hasAttribute('user-invalid')).toBe(false);
  });
});
