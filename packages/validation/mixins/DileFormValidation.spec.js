import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/input/input.js';
import { DileFormValidation } from './DileFormValidation.js';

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

const wait = () => new Promise((resolve) => setTimeout(resolve, 0));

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
      focusOut(code);
      await wait();
      resolveFirst('Old error');
      await wait();
      expect(code.errored).toBeFalsy();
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
  });
});
