import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { DileFormValidation } from '@dile/validation';
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/slide-menu/slide-menu.js';
import './ajax-form.js';
import './confirmed-ajax-form.js';
import { closeIcon } from '@dile/icons/index.js';
import '@dile/iconlib/material-icons/save.js';

class AjaxFormTestForm extends DileForm(LitElement) {
  render() {
    return html`<dile-input name="name" label="Name" required></dile-input>`;
  }
}
if (!customElements.get('ajax-form-test-form')) {
  customElements.define('ajax-form-test-form', AjaxFormTestForm);
}

class AjaxFormRulesForm extends DileFormValidation(DileForm(LitElement)) {
  render() {
    return html`<dile-input name="name" label="Name"></dile-input>`;
  }
}
if (!customElements.get('ajax-form-rules-form')) {
  customElements.define('ajax-form-rules-form', AjaxFormRulesForm);
}

class AjaxFormMenuForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-input name="name" label="Name"></dile-input>
      <dile-slide-menu label="Advanced">
        <dile-input name="reason" label="Reason"></dile-input>
      </dile-slide-menu>
    `;
  }
}
if (!customElements.get('ajax-form-menu-form')) {
  customElements.define('ajax-form-menu-form', AjaxFormMenuForm);
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('dile-ajax-form validation', () => {
  let post;

  beforeEach(() => {
    post = vi.fn(() => Promise.resolve({ status: 200, data: { message: 'Saved', data: {} } }));
    window.axiosInstance = { post };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
    vi.restoreAllMocks();
  });

  async function render(formTag = 'ajax-form-test-form', attributes = '', tag = 'dile-ajax-form') {
    document.body.innerHTML = `
      <${tag} operation="insert" endpoint="/api/items" ${attributes}>
        <${formTag} id="form"></${formTag}>
      </${tag}>`;
    const el = document.body.querySelector(tag);
    await el.updateComplete;
    await vi.waitFor(() => expect(el.translations.validation_error_feedback).toBeTruthy());
    return el;
  }

  function nameField(el) {
    return el.form.shadowRoot.querySelector('dile-input');
  }

  it('does not send an invalid form: shows the errors, a feedback message and dispatches dile-ajax-form-invalid', async () => {
    const el = await render();
    let detail;
    el.addEventListener('dile-ajax-form-invalid', (e) => { detail = e.detail; });

    await el.doAction();
    await flush();

    expect(post).not.toHaveBeenCalled();
    expect(detail).toEqual({ errors: { name: 'This field is required.' } });
    expect(nameField(el).message).toBe('This field is required.');
    expect(el.feedback.message).toBe('Please review the errors in the form');
  });

  it('sends a valid form', async () => {
    const el = await render();
    await el.form.setData({ name: 'Acme' });

    await el.doAction();
    await flush();

    expect(post).toHaveBeenCalledWith('/api/items', { name: 'Acme' }, undefined);
  });

  it('sends without validating with skipValidation', async () => {
    const el = await render('ajax-form-test-form', 'skipValidation');

    await el.doAction();
    await flush();

    expect(post).toHaveBeenCalled();
  });

  it('passes its language to the form for the messages', async () => {
    const el = await render('ajax-form-test-form', 'language="es"');
    await vi.waitFor(() => expect(el.translations.validation_error_feedback).toBe('Revisa los errores del formulario'));

    await el.doAction();

    expect(nameField(el).message).toBe('Este campo es obligatorio.');
  });

  it('hands its language to the form before sending, so live validation uses it too', async () => {
    const el = await render('ajax-form-test-form', 'language="es"');
    await vi.waitFor(() => expect(el.form.language).toBe('es'));

    const error = await el.form.validateField('name');

    expect(error).toBe('Este campo es obligatorio.');
  });

  it('does not hand its default English language to the form', async () => {
    const documentLang = document.documentElement.lang;
    document.documentElement.lang = 'es';
    try {
      const el = await render();
      await el.doAction();

      expect(el.form.language).toBeUndefined();
      expect(nameField(el).message).toBe('Este campo es obligatorio.');
    } finally {
      document.documentElement.lang = documentLang;
    }
  });

  it('hands validationSchema and validationMessages to a form with the DileFormValidation mixin', async () => {
    const el = await render('ajax-form-rules-form');
    el.validationSchema = { name: 'required|minLength:5' };
    el.validationMessages = { minLength: 'Too short' };
    await el.updateComplete;
    await el.form.setData({ name: 'Ana' });

    await el.doAction();
    await flush();

    expect(post).not.toHaveBeenCalled();
    expect(el.form.validationOperation).toBe('insert');
    expect(nameField(el).message).toBe('Too short');
  });

  it('warns once when validationSchema is set but the form has no setValidationSchema()', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await render();
    el.validationSchema = { name: 'minLength:5' };
    await el.updateComplete;
    await el.applyValidationSchema();

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('DileFormValidation');
  });

  it('dile-confirmed-ajax-form validates before asking for confirmation', async () => {
    const el = await render('ajax-form-test-form', '', 'dile-confirmed-ajax-form');
    const open = vi.spyOn(el.confirmDialog, 'open');

    await el.doAction();
    expect(open).not.toHaveBeenCalled();

    await el.form.setData({ name: 'Acme' });
    await el.doAction();
    expect(open).toHaveBeenCalled();
  });

  it('reveals and focuses the first field with a server validation error', async () => {
    const el = await render('ajax-form-menu-form');
    const menu = el.form.shadowRoot.querySelector('dile-slide-menu');
    const reason = el.form.shadowRoot.querySelector('dile-input[name="reason"]');
    await menu.updateComplete;
    expect(menu.opened).toBe(false);

    el.doErrorSave({ detail: { message: 'Invalid data', errors: { reason: 'The reason is mandatory' } } });
    await vi.waitFor(() => expect(reason.matches(':focus-within')).toBe(true));

    expect(menu.opened).toBe(true);
    expect(reason.message).toBe('The reason is mandatory');
  });

  it('shows the first server message of each field and dispatches save-error with the same shape as the frontend errors', async () => {
    const el = await render();
    const handler = vi.fn();
    el.addEventListener('save-error', handler);
    const response = { message: 'Invalid data', errors: { name: ['The name is too short.', 'The name is taken.'] } };
    el.doErrorSave({ detail: response });
    expect(nameField(el).message).toBe('The name is too short.');
    const { detail } = handler.mock.calls[0][0];
    expect(detail.validationErrors).toEqual({ name: 'The name is too short.' });
    expect(detail.previousDetail).toBe(response);
  });

  it('dispatches save-error with empty validationErrors when the server sends no errors', async () => {
    const el = await render();
    const handler = vi.fn();
    el.addEventListener('save-error', handler);
    el.doErrorSave({ detail: { message: 'Server error' } });
    expect(handler.mock.calls[0][0].detail.validationErrors).toEqual({});
  });
});

describe('dile-ajax-form cancel button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.removeProperty('--dile-button-background-color');
    document.body.style.removeProperty('--dile-button-text-color');
  });

  async function cancelButton() {
    document.body.innerHTML = `
      <dile-ajax-form operation="insert" endpoint="/api/items" showCancelButton>
        <ajax-form-test-form id="form"></ajax-form-test-form>
      </dile-ajax-form>`;
    const el = document.body.querySelector('dile-ajax-form');
    await el.updateComplete;
    const dileButton = el.shadowRoot.querySelector('.cancel_button');
    await dileButton.updateComplete;
    return dileButton.shadowRoot.querySelector('button');
  }

  it('keeps its own colors when the page sets global dile-button colors', async () => {
    document.body.style.setProperty('--dile-button-background-color', 'rgb(231, 76, 60)');
    document.body.style.setProperty('--dile-button-text-color', 'rgb(255, 255, 255)');
    const button = await cancelButton();
    const styles = getComputedStyle(button);
    expect(styles.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(styles.color).toBe('rgb(48, 48, 48)');
  });

  it('uses the --dile-ajax-form-cancel-button-* custom properties', async () => {
    document.body.style.setProperty('--dile-ajax-form-cancel-button-background-color', 'rgb(0, 0, 255)');
    document.body.style.setProperty('--dile-ajax-form-cancel-button-text-color', 'rgb(255, 255, 0)');
    const button = await cancelButton();
    const styles = getComputedStyle(button);
    expect(styles.backgroundColor).toBe('rgb(0, 0, 255)');
    expect(styles.color).toBe('rgb(255, 255, 0)');
    document.body.style.removeProperty('--dile-ajax-form-cancel-button-background-color');
    document.body.style.removeProperty('--dile-ajax-form-cancel-button-text-color');
  });
});

describe('dile-ajax-form action and cancel icons', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows a family.name string actionIcon (attribute) and a template cancelIcon instead of the buttons', async () => {
    document.body.innerHTML = `
      <dile-ajax-form operation="insert" endpoint="/api/items" actionIcon="material.save" showCancelButton>
        <ajax-form-test-form id="form"></ajax-form-test-form>
      </dile-ajax-form>`;
    const el = document.body.querySelector('dile-ajax-form');
    el.cancelIcon = closeIcon;
    await el.updateComplete;

    const action = el.shadowRoot.querySelector('dile-icon.actionIcon');
    await action.updateComplete;
    const iconlib = action.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.save');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-save')).toBeTruthy();

    const cancel = el.shadowRoot.querySelector('dile-icon.cancelIcon');
    await cancel.updateComplete;
    expect(cancel.shadowRoot.querySelector('svg')).toBeTruthy();

    expect(el.shadowRoot.querySelector('.actions dile-button')).toBeNull();
  });

  it('renders the icons as named buttons, disabled while the form is being sent', async () => {
    document.body.innerHTML = `
      <dile-ajax-form operation="insert" endpoint="/api/items" language="en" actionIcon="material.save" cancelIcon="material.close" actionLabel="Add item" showCancelButton>
        <ajax-form-test-form id="form"></ajax-form-test-form>
      </dile-ajax-form>`;
    const el = document.body.querySelector('dile-ajax-form');
    await el.updateComplete;
    const [action, cancel] = el.shadowRoot.querySelectorAll('.actions button');
    expect(action.getAttribute('aria-label')).toBe('Add item');
    await expect.poll(() => cancel.getAttribute('aria-label')).toBe('Cancel');

    let canceled = 0;
    el.addEventListener('form-canceled', () => { canceled++; });
    cancel.click();
    expect(canceled).toBe(1);

    el._loading = true;
    await el.updateComplete;
    expect(action.disabled).toBe(true);
    expect(cancel.disabled).toBe(true);
  });
});
