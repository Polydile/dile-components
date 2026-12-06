import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from './DileForm.js';
import { DileEmmitChange } from './DileEmmitChange.js';
import { DileFieldWrapper, fieldProps } from './DileFieldWrapper.js';
import '../../../components/select/select.js';
import '../../../components/slide-menu/slide-menu.js';
// Test-only integrations: a datepicker with its own validation and the live validation mixin
import '@dile/utils/components/datepicker/datepicker.js';
import { DileFormValidation } from '@dile/validation';

class WrappedSelect extends DileFieldWrapper(DileEmmitChange(LitElement)) {
  static get properties() {
    return {
      label: { type: String },
      value: { type: String },
    };
  }
  render() {
    return html`
      <dile-select ${fieldProps(this)} id="elselect" label=${this.label} .value=${this.value ?? ''}
        @element-changed=${this._changed}>
        <select slot="select">
          <option value="">Choose</option>
          <option value="21">21%</option>
          <option value="10">10%</option>
          <option value="4">4%</option>
        </select>
      </dile-select>
    `;
  }
  _changed(e) {
    this.value = e.detail.value;
  }
  updated(changed) {
    if (changed.has('value')) {
      this.emmitChange();
    }
  }
}
if (!customElements.get('wrapped-test-select')) {
  customElements.define('wrapped-test-select', WrappedSelect);
}

class WrappedDate extends DileFieldWrapper(LitElement) {
  static get properties() {
    return {
      value: { type: String },
    };
  }
  render() {
    return html`<dile-datepicker ${fieldProps(this)} id="date" maxDate="2030-01-01" .value=${this.value ?? ''}></dile-datepicker>`;
  }
}
if (!customElements.get('wrapped-test-date')) {
  customElements.define('wrapped-test-date', WrappedDate);
}

class WrapperTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <wrapped-test-select name="vat" label="VAT" required></wrapped-test-select>
      <wrapped-test-date name="date"></wrapped-test-date>
      <dile-slide-menu label="More">
        <wrapped-test-select name="unit" label="Unit" required></wrapped-test-select>
      </dile-slide-menu>
    `;
  }
}
if (!customElements.get('wrapper-test-form')) {
  customElements.define('wrapper-test-form', WrapperTestForm);
}

class WrapperLiveForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = { vat: 'in:21' };
  render() {
    return html`<wrapped-test-select name="vat" label="VAT" required hideErrorOnInput></wrapped-test-select>`;
  }
}
if (!customElements.get('wrapper-live-test-form')) {
  customElements.define('wrapper-live-test-form', WrapperLiveForm);
}

describe('DileFieldWrapper', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderForm(tag = 'wrapper-test-form') {
    const form = document.createElement(tag);
    document.body.appendChild(form);
    await form.updateComplete;
    const fields = [...form.shadowRoot.querySelectorAll('[name]')];
    await Promise.all(fields.map(field => field.updateComplete));
    return form;
  }

  const wrapper = (form, name) => form.shadowRoot.querySelector(`[name="${name}"]`);
  const inner = (el) => el.shadowRoot.querySelector('#elselect, #date');

  it('forwards required to the inner field, which shows the required indicator', async () => {
    const form = await renderForm();
    const vat = wrapper(form, 'vat');
    const select = inner(vat);
    expect(vat.hasAttribute('required')).toBe(true);
    expect(select.required).toBe(true);
    expect(select.hasAttribute('required')).toBe(true);
    expect(select.elselect.getAttribute('aria-required')).toBe('true');
    const label = select.shadowRoot.querySelector('.field-label');
    expect(getComputedStyle(label, '::after').content).not.toBe('none');
  });

  it('shows the errors of validate() in the inner field and focuses it', async () => {
    const form = await renderForm();
    const vat = wrapper(form, 'vat');
    const { valid, errors } = await form.validate();
    expect(valid).toBe(false);
    expect(errors.vat).toBe('This field is required.');
    await vat.updateComplete;
    const select = inner(vat);
    await select.updateComplete;
    expect(select.errored).toBe(true);
    expect(select.message).toBe('This field is required.');
    expect(select.shadowRoot.querySelector('.message').textContent).toContain('This field is required.');
    expect(select.elselect.matches(':focus')).toBe(true);
  });

  it('delegates isEmpty() and clears the error of the inner field', async () => {
    const form = await renderForm();
    const vat = wrapper(form, 'vat');
    await form.setData({ vat: '21', unit: '10' });
    await vat.updateComplete;
    expect(vat.isEmpty()).toBe(false);
    expect((await form.validate()).errors.vat).toBeUndefined();
    form.showError('vat', 'Server error');
    await vat.updateComplete;
    expect(inner(vat).message).toBe('Server error');
    vat.clearError();
    await vat.updateComplete;
    expect(inner(vat).errored).toBe(false);
    expect(inner(vat).message).toBe('');
  });

  it('reports the own error of a wrapped datepicker', async () => {
    const form = await renderForm();
    await form.setData({ vat: '21', unit: '10', date: '2031-05-05' });
    const date = wrapper(form, 'date');
    await date.updateComplete;
    const picker = inner(date);
    await picker.updateComplete;
    const ownError = picker.getValidationError();
    expect(ownError).toBeTruthy();
    expect(date.getValidationError()).toBe(ownError);
    const { errors } = await form.validate();
    expect(errors.date).toBe(ownError);
    await date.updateComplete;
    expect(picker.errored).toBe(true);
    expect(picker.message).toBe(ownError);
  });

  it('reveals a wrapped field inside a closed slide menu (dile-reveal) and focuses it', async () => {
    const form = await renderForm();
    await form.setData({ vat: '21' });
    const menu = form.shadowRoot.querySelector('dile-slide-menu');
    const unit = wrapper(form, 'unit');
    expect(menu.opened).toBeFalsy();
    const { errors } = await form.validate();
    expect(errors).toEqual({ unit: 'This field is required.' });
    expect(menu.opened).toBe(true);
    await vi.waitFor(() => expect(inner(unit).elselect.matches(':focus')).toBe(true));
  });

  it('revalidates live and keeps the error until the value is valid, with hideErrorOnInput', async () => {
    const form = await renderForm('wrapper-live-test-form');
    const vat = wrapper(form, 'vat');
    const select = inner(vat);
    expect(select.hideErrorOnInput).toBe(true);
    await form.validate();
    await vat.updateComplete;
    expect(select.errored).toBe(true);

    // The user picks a valid option: the error goes away
    select.elselect.value = '21';
    select.elselect.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(vat.errored).toBe(false));
    await vat.updateComplete;
    expect(select.errored).toBe(false);

    // Back to the empty option and leaving the field: the error is shown again in the inner field
    select.elselect.value = '';
    select.elselect.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(vat.value).toBe(''));
    select.elselect.blur();
    await vi.waitFor(() => expect(vat.errored).toBe(true));
    await vat.updateComplete;
    await vi.waitFor(() => expect(select.errored).toBe(true));
    expect(select.message).toBe('This field is required.');
  });

  it('shows again an error that the inner field hid on input when the new value is still invalid', async () => {
    const form = await renderForm('wrapper-live-test-form');
    const vat = wrapper(form, 'vat');
    const select = inner(vat);
    await form.setData({ vat: '10' });
    await vat.updateComplete;
    await form.validate();
    await vat.updateComplete;
    const error = vat.message;
    expect(error).toBeTruthy();
    expect(select.message).toBe(error);

    select.elselect.value = '4';
    select.elselect.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(vat.value).toBe('4'));
    await vat.updateComplete;
    await select.updateComplete;
    expect(vat.errored).toBe(true);
    expect(select.errored).toBe(true);
    expect(select.message).toBe(error);
  });
});

class NativeWrappedSelect extends WrappedSelect {
  static formAssociated = true;
}
if (!customElements.get('native-wrapped-test-select')) {
  customElements.define('native-wrapped-test-select', NativeWrappedSelect);
}

class NativeWrappedDate extends WrappedDate {
  static formAssociated = true;
}
if (!customElements.get('native-wrapped-test-date')) {
  customElements.define('native-wrapped-test-date', NativeWrappedDate);
}

describe('DileFieldWrapper in a native form (formAssociated)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderNativeForm(markup) {
    const form = document.createElement('form');
    form.innerHTML = markup;
    document.body.appendChild(form);
    const wrappers = [...form.querySelectorAll('[name]')];
    await Promise.all(wrappers.map(el => el.updateComplete));
    await Promise.all(wrappers.flatMap(el => el.innerFields.map(field => field.updateComplete)));
    return form;
  }

  const inner = (el) => el.shadowRoot.querySelector('#elselect, #date');

  it('a required empty wrapper is valueMissing and blocks the native submit', async () => {
    const form = await renderNativeForm('<native-wrapped-test-select name="vat" label="VAT" required></native-wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    expect(vat.internals).toBeInstanceOf(ElementInternals);
    expect(vat.willValidate).toBe(true);
    expect(vat.validity.valueMissing).toBe(true);
    expect(vat.validationMessage).toBe('This field is required.');
    expect(form.checkValidity()).toBe(false);
    expect(vat.matches(':invalid')).toBe(true);
    let submitted = false;
    form.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
    form.requestSubmit();
    expect(submitted).toBe(false);
    expect(vat.hasAttribute('user-invalid')).toBe(true);
  });

  it('submits its value and becomes valid when the user picks an option', async () => {
    const form = await renderNativeForm('<native-wrapped-test-select name="vat" label="VAT" required></native-wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    const select = inner(vat);
    select.elselect.value = '21';
    select.elselect.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(vat.validity.valid).toBe(true));
    expect(form.checkValidity()).toBe(true);
    expect([...new FormData(form)]).toEqual([['vat', '21']]);
  });

  it('the inner field is not a second control of the form', async () => {
    const form = await renderNativeForm('<native-wrapped-test-select name="vat" label="VAT" required></native-wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    expect([...form.elements]).toEqual([vat]);
    expect(inner(vat).internals.form).toBe(null);
  });

  it('points the error to the control of the inner field', async () => {
    const form = await renderNativeForm('<native-wrapped-test-select name="vat" label="VAT" required></native-wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    expect(vat.validityAnchor).toBe(inner(vat).elselect);
  });

  it('reports the own error of a wrapped datepicker as customError', async () => {
    const form = await renderNativeForm('<native-wrapped-test-date name="date"></native-wrapped-test-date>');
    const date = form.querySelector('[name="date"]');
    expect(date.validity.valid).toBe(true);
    date.value = '2031-05-05';
    await vi.waitFor(() => expect(date.validity.customError).toBe(true));
    expect(date.validationMessage).toBe(inner(date).getValidationError());
    expect(form.checkValidity()).toBe(false);
  });

  it('skips disabled wrappers and supports setCustomValidity()', async () => {
    const form = await renderNativeForm(`
      <native-wrapped-test-select name="a" required disabled></native-wrapped-test-select>
      <native-wrapped-test-select name="b" value="21"></native-wrapped-test-select>
    `);
    expect(form.checkValidity()).toBe(true);
    const b = form.querySelector('[name="b"]');
    b.setCustomValidity('Not available');
    expect(b.validity.customError).toBe(true);
    expect(form.checkValidity()).toBe(false);
  });

  it('restores the first value and clears the error on form reset', async () => {
    const form = await renderNativeForm('<native-wrapped-test-select name="vat" value="10" required></native-wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    vat.value = '';
    vat.errored = true;
    vat.message = 'Error';
    await vi.waitFor(() => expect(vat.validity.valueMissing).toBe(true));
    form.reset();
    await vat.updateComplete;
    expect(vat.value).toBe('10');
    expect(vat.errored).toBe(false);
    await vi.waitFor(() => expect(vat.validity.valid).toBe(true));
    expect([...new FormData(form)]).toEqual([['vat', '10']]);
  });

  it('wrappers without formAssociated are not part of the native form', async () => {
    const form = await renderNativeForm('<wrapped-test-select name="vat" required></wrapped-test-select>');
    const vat = form.querySelector('[name="vat"]');
    expect(vat.internals).toBeUndefined();
    expect(vat.willValidate).toBe(false);
    expect(form.checkValidity()).toBe(true);
    expect([...new FormData(form)]).toEqual([]);
  });
});
