import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/input/input.js';
import { DileFormValidation } from './DileFormValidation.js';
import { registerMessages, getRegisteredMessage } from '../src/registry.js';

class RulesTestForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = {
    email: 'required|email',
    age: ['integer', ['between', 18, 120]],
    items: 'minLength:3',
    password_confirmation: 'same:password',
  };

  render() {
    return html`
      <dile-input name="email" label="Email"></dile-input>
      <dile-input name="age" label="Age"></dile-input>
      <dile-input name="code" label="Code" validations="pattern:[A-Z]{3}"></dile-input>
      <dile-input name="nick" label="Nick" required validations="minLength:3"></dile-input>
      <dile-input name="items[]"></dile-input>
      <dile-input name="password" label="Password"></dile-input>
      <dile-input name="password_confirmation" label="Repeat password"></dile-input>
      <dile-input name="slug" label="Slug" validate-on="input" validations="pattern:[a-z-]+"></dile-input>
      <dile-input name="late" label="Late" validate-on="submit" validations="email"></dile-input>
    `;
  }
}
if (!customElements.get('rules-test-form')) {
  customElements.define('rules-test-form', RulesTestForm);
}

class HideErrorTestForm extends DileFormValidation(DileForm(LitElement)) {
  render() {
    return html`
      <dile-input name="title" label="Title" required hideErrorOnInput validations="minLength:3"></dile-input>
      <dile-input name="slug" label="Slug" hideErrorOnInput validations="pattern:[a-z-]+"></dile-input>
      <dile-input name="sku" label="SKU" hideErrorOnInput></dile-input>
    `;
  }
}
if (!customElements.get('hide-error-test-form')) {
  customElements.define('hide-error-test-form', HideErrorTestForm);
}

class DependentTestForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = {
    password_confirmation: 'same:password',
    exemption_reason: [(value, ctx) => Number(ctx.valueOf('vat')) === 0 || 'No exemption reason with VAT.'],
    end: { rules: [(value, ctx) => ctx.form.minEnd === undefined || Number(value) >= ctx.form.minEnd || 'Too early.'], dependsOn: ['start'] },
    a: [(value, ctx) => ctx.valueOf('b') !== value || 'A equals B.'],
    b: [(value, ctx) => ctx.valueOf('a') !== value || 'B equals A.'],
  };

  constructor() {
    super();
    this.rules = {
      zipLength: { validate: (value, params, ctx) => ctx.form.zipLength === undefined || value.length === ctx.form.zipLength, message: 'Wrong ZIP.' },
    };
  }

  render() {
    return html`
      <dile-input name="password" label="Password"></dile-input>
      <dile-input name="password_confirmation" label="Repeat password"></dile-input>
      <dile-input name="vat" label="VAT"></dile-input>
      <dile-input name="exemption_reason" label="Exemption reason"></dile-input>
      <dile-input name="start" label="Start"></dile-input>
      <dile-input name="end" label="End"></dile-input>
      <dile-input name="country" label="Country"></dile-input>
      <dile-input name="zip" label="ZIP" validate-depends-on="country" validations="zipLength"></dile-input>
      <dile-input name="a" label="A"></dile-input>
      <dile-input name="b" label="B"></dile-input>
    `;
  }
}
if (!customElements.get('dependent-test-form')) {
  customElements.define('dependent-test-form', DependentTestForm);
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 0));

class ConditionalTestForm extends DileFormValidation(DileForm(LitElement)) {
  static properties = { isCompany: { type: Boolean } };
  static validations = {
    dir3: { rules: ['required', 'pattern:[A-Z0-9]{9}'], when: ({ valueOf }) => valueOf('public') === 'yes' },
  };

  render() {
    return html`
      <dile-input name="vat" label="VAT" ?required=${this.isCompany}></dile-input>
      <dile-input name="public" label="Public"></dile-input>
      <dile-input name="dir3" label="DIR3" message="Nine letters or digits."></dile-input>
    `;
  }
}
if (!customElements.get('conditional-test-form')) {
  customElements.define('conditional-test-form', ConditionalTestForm);
}

describe('DileFormValidation', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderForm() {
    const form = document.createElement('rules-test-form');
    document.body.appendChild(form);
    await form.updateComplete;
    return form;
  }

  function field(form, name) {
    return form.shadowRoot.querySelector(`[name="${name}"]`);
  }

  const validData = { email: 'ana@example.com', age: '30', code: 'ABC', nick: 'anita', items: ['abc'], password: 'x', password_confirmation: 'x' };

  it('runs the static validations and the validations attributes in validate()', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, email: 'bad', age: '12', code: 'abc', items: ['ab'], password_confirmation: 'y' });
    const { valid, errors } = await form.validate();
    expect(valid).toBe(false);
    expect(errors).toEqual({
      email: 'Enter a valid email address.',
      age: 'The value must be between 18 and 120.',
      code: 'The format is not valid.',
      'items.0': 'Enter at least 3 characters.',
      password_confirmation: 'This field must match Password.',
    });
  });

  it('is valid with valid data', async () => {
    const form = await renderForm();
    await form.setData(validData);
    expect(await form.validate()).toEqual({ valid: true, errors: {} });
  });

  it('checks the required attribute before the rules', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, nick: '' });
    expect((await form.validate()).errors).toEqual({ nick: 'This field is required.' });
    await form.setData({ nick: 'ab' });
    expect((await form.validate()).errors).toEqual({ nick: 'Enter at least 3 characters.' });
  });

  it('gives precedence to setValidationSchema(), then the static validations, then the attribute', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, code: 'abc' });
    form.setValidationSchema({ code: 'minLength:5', email: '' }, { operation: 'update' });
    expect((await form.validate()).errors).toEqual({ code: 'Enter at least 5 characters.' });
    expect(form.validationOperation).toBe('update');
    form.setValidationSchema(null);
    expect((await form.validate()).errors).toEqual({ code: 'The format is not valid.' });
  });

  it('uses the validationMessages of the form, per rule or per field', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, email: 'bad', code: 'abc' });
    form.validationMessages = { 'email.email': 'Check your email', pattern: 'Wrong format' };
    expect((await form.validate()).errors).toEqual({ email: 'Check your email', code: 'Wrong format' });
  });

  it('uses the messages of setValidationSchema(), also for the required attribute', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, email: 'bad', nick: '' });
    form.validationMessages = { email: 'Form message' };
    form.setValidationSchema(null, { messages: { email: 'Schema message', required: 'Schema required' } });
    expect((await form.validate()).errors).toEqual({ email: 'Schema message', nick: 'Schema required' });
  });

  it('uses per-field validationMessages for the required attribute', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, nick: '' });
    form.validationMessages = { 'nick.required': 'Pick a nick', required: 'Mandatory' };
    expect((await form.validate()).errors).toEqual({ nick: 'Pick a nick' });
    expect(await form.validateField('nick')).toBe('Pick a nick');
  });

  it('uses per-field messages of setValidationSchema() for the required attribute, with {label}', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, nick: '' });
    form.validationMessages = { required: 'Form required' };
    form.setValidationSchema(null, { messages: { 'nick.required': '{label} is mandatory' } });
    expect((await form.validate()).errors).toEqual({ nick: 'Nick is mandatory' });
  });

  it('uses registerMessages() for the required attribute', async () => {
    const original = getRegisteredMessage('en', 'required');
    registerMessages('en', { required: 'Registered: {label} needed' });
    try {
      const form = await renderForm();
      form.language = 'en';
      await form.setData({ ...validData, nick: '' });
      expect((await form.validate()).errors).toEqual({ nick: 'Registered: Nick needed' });
    } finally {
      registerMessages('en', { required: original });
    }
  });

  it('uses items.required and items.*.required for array fields, by attribute or by rule', async () => {
    const form = await renderForm();
    await form.setData({ ...validData, items: [''] });
    field(form, 'items[]').setAttribute('required', '');
    form.setValidationSchema(null, { messages: { 'items.*.required': 'Fill the item' } });
    expect((await form.validate()).errors).toEqual({ 'items.0': 'Fill the item' });
    field(form, 'items[]').removeAttribute('required');
    form.setValidationSchema({ items: 'required' }, { messages: { 'items.*.required': 'Fill the item' } });
    await form.setData({ ...validData, items: [''] });
    expect((await form.validate()).errors).toEqual({ 'items.0': 'Fill the item' });
    form.setValidationSchema({ items: 'required' }, { messages: { 'items.required': 'Items needed' } });
    expect((await form.validate()).errors).toEqual({ 'items.0': 'Items needed' });
  });

  it('uses local rules of the form', async () => {
    const form = await renderForm();
    form.rules = { pattern: { validate: () => 'Local pattern' } };
    await form.setData({ ...validData, code: 'abc' });
    expect((await form.validate()).errors).toEqual({ code: 'Local pattern' });
  });

  describe('live validation', () => {
    function focusIn(node) {
      node.shadowRoot.querySelector('input').dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    }
    function focusOut(node) {
      node.shadowRoot.querySelector('input').dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    }
    async function type(node, text) {
      const input = node.shadowRoot.querySelector('input');
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      await node.updateComplete;
      await wait();
    }

    it('eager: validates on blur, then revalidates on every change while there is an error', async () => {
      const form = await renderForm();
      const email = field(form, 'email');
      focusIn(email);
      await type(email, 'bad');
      expect(email.errored).toBeFalsy();
      focusOut(email);
      await wait();
      expect(email.message).toBe('Enter a valid email address.');
      await type(email, 'ana@example.com');
      expect(email.errored).toBe(false);
      await type(email, 'bad again');
      expect(email.errored).toBe(false);
    });

    it('input: validates touched fields on every change', async () => {
      const form = await renderForm();
      const slug = field(form, 'slug');
      focusIn(slug);
      await type(slug, 'Bad Slug');
      expect(slug.message).toBe('The format is not valid.');
      await type(slug, 'good-slug');
      expect(slug.errored).toBe(false);
    });

    it('submit: does not validate live', async () => {
      const form = await renderForm();
      const late = field(form, 'late');
      focusIn(late);
      await type(late, 'bad');
      focusOut(late);
      await wait();
      expect(late.errored).toBeFalsy();
    });

    it('blur mode from the form property', async () => {
      const form = await renderForm();
      form.validateOn = 'blur';
      const email = field(form, 'email');
      focusIn(email);
      focusOut(email);
      await wait();
      expect(email.message).toBe('This field is required.');
      await type(email, 'ana@example.com');
      expect(email.errored).toBe(true);
    });

    it('does not validate untouched fields changed by setData()', async () => {
      const form = await renderForm();
      form.showError('email', 'Server error');
      await form.setData({ email: 'bad' });
      await wait();
      expect(field(form, 'email').message).toBe('Server error');
    });

    it('does nothing with novalidate', async () => {
      const form = await renderForm();
      form.novalidate = true;
      const email = field(form, 'email');
      focusIn(email);
      focusOut(email);
      await wait();
      expect(email.errored).toBeFalsy();
    });

    it('discards the result of an older async validation', async () => {
      const form = await renderForm();
      let resolveFirst;
      let calls = 0;
      form.rules = {
        slow: {
          validate: () => {
            calls++;
            if (calls === 1) {
              return new Promise((resolve) => { resolveFirst = resolve; });
            }
            return true;
          },
        },
      };
      form.setValidationSchema({ code: 'slow' });
      const code = field(form, 'code');
      focusIn(code);
      await type(code, 'x');
      focusOut(code);
      // The first validation is waiting for its async rule when the second one starts
      await wait();
      expect(calls).toBe(1);
      focusOut(code);
      await wait();
      resolveFirst('Old error');
      await wait();
      expect(code.errored).toBeFalsy();
    });

    describe('with hideErrorOnInput', () => {
      async function renderHideForm() {
        const form = document.createElement('hide-error-test-form');
        document.body.appendChild(form);
        await form.updateComplete;
        return form;
      }

      it('eager: keeps revalidating while typing instead of hiding the error', async () => {
        const form = await renderHideForm();
        const title = field(form, 'title');
        await form.validate({ focus: false });
        expect(title.message).toBe('This field is required.');
        focusIn(title);
        await type(title, 'H');
        expect(title.message).toBe('Enter at least 3 characters.');
        await type(title, '');
        expect(title.errored).toBe(true);
        expect(title.message).toBe('This field is required.');
        await type(title, 'Hello');
        expect(title.errored).toBe(false);
      });

      it('eager: a server error goes away when the value passes the client rules', async () => {
        const form = await renderHideForm();
        const slug = field(form, 'slug');
        form.showErrors({ slug: 'The slug is taken.' });
        focusIn(slug);
        await type(slug, 'Bad Slug');
        expect(slug.message).toBe('The format is not valid.');
        await type(slug, 'free-slug');
        expect(slug.errored).toBe(false);
      });

      it('eager: a server error of a field without rules goes away when it changes', async () => {
        const form = await renderHideForm();
        const sku = field(form, 'sku');
        form.showErrors({ sku: 'Duplicated SKU.' });
        focusIn(sku);
        await type(sku, 'X1');
        expect(sku.errored).toBe(false);
        await type(sku, 'X12');
        expect(sku.errored).toBe(false);
      });

      it('keeps a server error when the user leaves the field without changing it', async () => {
        const form = await renderHideForm();
        const sku = field(form, 'sku');
        await form.setData({ sku: 'X1' });
        form.showErrors({ sku: 'Duplicated SKU.' });
        focusIn(sku);
        focusOut(sku);
        await wait();
        expect(sku.errored).toBe(true);
        expect(sku.message).toBe('Duplicated SKU.');
      });

      it('keeps a server error when the value goes back to the one it had', async () => {
        const form = await renderHideForm();
        form.validateOn = 'blur';
        const sku = field(form, 'sku');
        await form.setData({ sku: 'X1' });
        form.showErrors({ sku: 'Duplicated SKU.' });
        focusIn(sku);
        await type(sku, 'X12');
        expect(sku.errored).toBe(false);
        await type(sku, 'X1');
        focusOut(sku);
        await wait();
        expect(sku.errored).toBe(true);
        expect(sku.message).toBe('Duplicated SKU.');
      });

      it('validates a server error again on blur once the value changed', async () => {
        const form = await renderHideForm();
        form.validateOn = 'blur';
        const sku = field(form, 'sku');
        await form.setData({ sku: 'X1' });
        form.showErrors({ sku: 'Duplicated SKU.' });
        focusIn(sku);
        await type(sku, 'X2');
        focusOut(sku);
        await wait();
        expect(sku.errored).toBe(false);
      });

      it('eager with debounce: keeps the error shown until the revalidation', async () => {
        const form = await renderHideForm();
        form.validateDebounce = 40;
        const title = field(form, 'title');
        await form.validate({ focus: false });
        focusIn(title);
        await type(title, 'H');
        expect(title.errored).toBe(true);
        expect(title.shadowRoot.textContent).toContain('This field is required.');
        await new Promise((resolve) => setTimeout(resolve, 60));
        expect(title.message).toBe('Enter at least 3 characters.');
        await type(title, 'Hello');
        expect(title.errored).toBe(true);
        await new Promise((resolve) => setTimeout(resolve, 60));
        expect(title.errored).toBe(false);
      });

      it('blur: hideErrorOnInput clears the error and it comes back on blur', async () => {
        const form = await renderHideForm();
        form.validateOn = 'blur';
        const title = field(form, 'title');
        await form.validate({ focus: false });
        focusIn(title);
        await type(title, 'H');
        expect(title.errored).toBe(false);
        focusOut(title);
        await wait();
        expect(title.message).toBe('Enter at least 3 characters.');
      });
    });

    describe('fields that depend on other fields', () => {
      async function renderDependentForm() {
        const form = document.createElement('dependent-test-form');
        document.body.appendChild(form);
        await form.updateComplete;
        return form;
      }

      async function fill(node, text) {
        focusIn(node);
        await type(node, text);
        focusOut(node);
        await wait();
      }

      it('same: changing the password revalidates the touched confirmation', async () => {
        const form = await renderDependentForm();
        const password = field(form, 'password');
        const confirmation = field(form, 'password_confirmation');
        await fill(password, 'secret');
        await fill(confirmation, 'secret');
        expect(confirmation.errored).toBeFalsy();
        await fill(password, 'secret2');
        expect(confirmation.message).toBe('This field must match Password.');
        await fill(password, 'secret');
        expect(confirmation.errored).toBe(false);
      });

      it('a change made by code revalidates only the dependents that show an error', async () => {
        const form = await renderDependentForm();
        const confirmation = field(form, 'password_confirmation');
        const reason = field(form, 'exemption_reason');
        await form.setData({ password: 'secret', vat: '0' });
        await fill(confirmation, 'secret');
        await fill(reason, 'Export');
        expect(confirmation.errored).toBeFalsy();
        expect(reason.errored).toBeFalsy();
        // Touched dependents without an error are not validated by a change made by code
        await form.setData({ password: 'other', vat: '21' });
        await wait();
        expect(confirmation.errored).toBeFalsy();
        expect(reason.errored).toBeFalsy();
        await form.validate({ focus: false });
        expect(confirmation.errored).toBe(true);
        expect(reason.errored).toBe(true);
        await form.setData({ password: 'secret', vat: '0' });
        await wait();
        expect(confirmation.errored).toBe(false);
        expect(reason.errored).toBe(false);
      });

      it('inline rule with valueOf(): setting the VAT to 0 clears the exemption error', async () => {
        const form = await renderDependentForm();
        const vat = field(form, 'vat');
        const reason = field(form, 'exemption_reason');
        await fill(vat, '21');
        await fill(reason, 'E1');
        expect(reason.message).toBe('No exemption reason with VAT.');
        await fill(vat, '0');
        expect(reason.errored).toBe(false);
      });

      it('revalidates a dependent with an error shown by validate()', async () => {
        const form = await renderDependentForm();
        await form.setData({ vat: '21', exemption_reason: 'E1' });
        await form.validate({ focus: false });
        const reason = field(form, 'exemption_reason');
        expect(reason.errored).toBe(true);
        const vat = field(form, 'vat');
        focusIn(vat);
        await type(vat, '0');
        expect(reason.errored).toBe(false);
      });

      it('does not show errors in untouched dependents', async () => {
        const form = await renderDependentForm();
        await form.setData({ password_confirmation: 'other' });
        await form.validateField('password_confirmation');
        form.clearErrors();
        await fill(field(form, 'password'), 'secret');
        expect(field(form, 'password_confirmation').errored).toBeFalsy();
      });

      it('dependsOn in the schema entry', async () => {
        const form = await renderDependentForm();
        const end = field(form, 'end');
        form.minEnd = 5;
        await fill(end, '3');
        expect(end.message).toBe('Too early.');
        form.minEnd = 1;
        await fill(field(form, 'start'), '1');
        expect(end.errored).toBe(false);
      });

      it('validate-depends-on attribute', async () => {
        const form = await renderDependentForm();
        form.zipLength = 5;
        const zip = field(form, 'zip');
        await fill(zip, '123');
        expect(zip.message).toBe('Wrong ZIP.');
        form.zipLength = 3;
        await fill(field(form, 'country'), 'PT');
        expect(zip.errored).toBe(false);
      });

      it('mutual dependencies do not loop', async () => {
        const form = await renderDependentForm();
        let calls = 0;
        const original = form.validateFieldRules.bind(form);
        form.validateFieldRules = (...args) => { calls++; return original(...args); };
        const a = field(form, 'a');
        const b = field(form, 'b');
        await fill(a, 'x');
        await fill(b, 'x');
        expect(b.message).toBe('B equals A.');
        expect(a.message).toBe('A equals B.');
        calls = 0;
        focusIn(b);
        await type(b, 'y');
        await wait();
        expect(calls).toBe(2);
        expect(a.errored).toBe(false);
        expect(b.errored).toBe(false);
      });
    });

    describe('debounce', () => {
      const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

      async function renderCountingForm(debounceAttribute = '') {
        const form = await renderForm();
        let calls = 0;
        form.rules = { counted: { validate: (value) => { calls++; return value.length > 3; } } };
        form.setValidationSchema({ slug: 'counted' });
        const slug = field(form, 'slug');
        if (debounceAttribute) {
          slug.setAttribute('validate-debounce', debounceAttribute);
        }
        return { form, slug, calls: () => calls };
      }

      it('waits for the last change before validating', async () => {
        const { form, slug, calls } = await renderCountingForm();
        form.validateDebounce = 40;
        focusIn(slug);
        await type(slug, 'a');
        await type(slug, 'ab');
        await type(slug, 'abc');
        expect(calls()).toBe(0);
        await sleep(60);
        expect(calls()).toBe(1);
        expect(slug.errored).toBe(true);
      });

      it('the validate-debounce attribute overrides the form property', async () => {
        const { slug, calls } = await renderCountingForm('40');
        focusIn(slug);
        await type(slug, 'a');
        await type(slug, 'ab');
        expect(calls()).toBe(0);
        await sleep(60);
        expect(calls()).toBe(1);
      });

      it('validates at once on blur, cancelling the pending validation', async () => {
        const { form, slug, calls } = await renderCountingForm();
        form.validateDebounce = 40;
        focusIn(slug);
        await type(slug, 'ab');
        focusOut(slug);
        await wait();
        expect(calls()).toBe(1);
        expect(slug.errored).toBe(true);
        await sleep(60);
        expect(calls()).toBe(1);
      });

      it('without debounce validates on every change', async () => {
        const { slug, calls } = await renderCountingForm();
        focusIn(slug);
        await type(slug, 'a');
        await type(slug, 'ab');
        expect(calls()).toBe(2);
      });
    });
    describe('conditional fields', () => {
      async function renderConditionalForm() {
        const form = document.createElement('conditional-test-form');
        form.isCompany = true;
        document.body.appendChild(form);
        await form.updateComplete;
        return form;
      }

      async function fill(node, text) {
        focusIn(node);
        await type(node, text);
        focusOut(node);
        await wait();
      }

      it('clears a required error when the field stops being required', async () => {
        const form = await renderConditionalForm();
        const vat = field(form, 'vat');
        await form.validate({ focus: false });
        expect(vat.message).toBe('This field is required.');
        form.isCompany = false;
        await form.updateComplete;
        await wait();
        expect(vat.errored).toBe(false);
        expect(vat.message).toBe('');
      });

      it('shows the help text of a field again when its error is cleared', async () => {
        const form = await renderConditionalForm();
        const dir3 = field(form, 'dir3');
        await fill(field(form, 'public'), 'yes');
        await fill(dir3, 'abc');
        expect(dir3.message).toBe('The format is not valid.');
        await type(dir3, 'ABCDE1234');
        expect(dir3.errored).toBe(false);
        expect(dir3.message).toBe('Nine letters or digits.');
        await type(dir3, 'abc');
        await form.validate({ focus: false });
        expect(dir3.errored).toBe(true);
        form.clearErrors();
        expect(dir3.message).toBe('Nine letters or digits.');
      });

      it('checks the rules of an entry with when only when its condition is true', async () => {
        const form = await renderConditionalForm();
        const dir3 = field(form, 'dir3');
        await form.setData({ vat: 'B1', public: 'no', dir3: 'bad' });
        expect((await form.validate({ focus: false })).valid).toBe(true);
        await fill(dir3, 'bad');
        await fill(field(form, 'public'), 'yes');
        expect(dir3.message).toBe('The format is not valid.');
        await fill(field(form, 'public'), 'no');
        expect(dir3.errored).toBe(false);
      });
    });
  });
});
