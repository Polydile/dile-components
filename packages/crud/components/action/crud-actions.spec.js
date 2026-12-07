import { describe, it, expect, afterEach, vi } from 'vitest';
import { html } from 'lit';
import '@dile/ui/components/button/button.js';
import './crud-actions.js';

async function createActions(actionIds, maxItems) {
  const el = document.createElement('dile-crud-actions');
  el.language = 'en';
  el.actions = [{ name: 'DeleteAction', label: 'Delete' }];
  el.formActionsTemplate = () => html``;
  el.actionIds = actionIds;
  el.maxItems = maxItems;
  document.body.appendChild(el);
  await vi.waitFor(() => expect(el.translations.select_matching).toBeTruthy());
  await el.updateComplete;
  return el;
}

describe('dile-crud-actions limit', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('warns and disables the action when the selection exceeds maxItems', async () => {
    const el = await createActions([1, 2, 3], 2);

    expect(el.shadowRoot.querySelector('.limit').textContent).toContain('3');
    expect(el.shadowRoot.querySelector('dile-button').disabled).toBe(true);

    let requested = false;
    el.addEventListener('crud-action-requested', () => { requested = true; });
    el.showAction();
    expect(requested).toBe(false);
  });

  it('allows the action within maxItems or without limit', async () => {
    const el = await createActions([1, 2], 2);
    expect(el.shadowRoot.querySelector('.limit')).toBeNull();
    expect(el.shadowRoot.querySelector('dile-button').disabled).toBe(false);

    el.maxItems = undefined;
    el.actionIds = [1, 2, 3, 4];
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.limit')).toBeNull();
  });
});

describe('dile-crud-actions labels', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createWithActions(actions, language) {
    const el = document.createElement('dile-crud-actions');
    el.language = language;
    el.actions = actions;
    el.formActionsTemplate = () => html``;
    el.actionIds = [1];
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.translations.select_matching).toBeTruthy());
    await el.updateComplete;
    return [...el.shadowRoot.querySelectorAll('option')].map(option => option.textContent.trim());
  }

  it('translates the label of a DeleteAction without label', async () => {
    expect(await createWithActions([{ name: 'DeleteAction' }], 'es')).toEqual(['Borrar']);
  });

  it('keeps the label of the action when it is set', async () => {
    expect(await createWithActions([{ name: 'DeleteAction', label: 'Delete countries' }, { name: 'Publish', label: 'Publish' }], 'es'))
      .toEqual(['Delete countries', 'Publish']);
  });
});

// ---- Validation of the action forms ----

import { LitElement } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { DileFormValidation } from '@dile/validation';
import '@dile/ui/components/input/input.js';

class ActionTestForm extends DileFormValidation(DileForm(LitElement)) {
  render() {
    return html`<dile-input name="name" label="Name" required></dile-input>`;
  }
}
if (!customElements.get('action-test-form')) {
  customElements.define('action-test-form', ActionTestForm);
}

describe('dile-crud-actions validation', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  async function createValidatingActions() {
    const el = document.createElement('dile-crud-actions');
    el.language = 'en';
    el.actions = [{ name: 'ChangeName', label: 'Change name' }];
    el.selection = 'ChangeName';
    el.formActionsTemplate = () => html`<action-test-form action="ChangeName"></action-test-form>`;
    el.actionIds = [1];
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.translations.select_matching).toBeTruthy());
    await el.updateComplete;
    await el.selectedActionForm.updateComplete;
    return el;
  }

  it('does not run the action when its form is invalid and keeps the confirm open', async () => {
    const el = await createValidatingActions();
    const request = vi.spyOn(el.ajaxAction, 'generateRequest').mockImplementation(() => {});
    const resetProcessing = vi.spyOn(el.confirmElement, 'resetProcessing');
    let detail;
    el.addEventListener('crud-action-invalid', (e) => { detail = e.detail; });

    await el.doAction();

    expect(request).not.toHaveBeenCalled();
    expect(resetProcessing).toHaveBeenCalled();
    expect(el.loading).toBe(false);
    expect(detail).toEqual({ action: 'ChangeName', errors: { name: 'This field is required.' } });
  });

  it('runs the action when its form is valid', async () => {
    const el = await createValidatingActions();
    const request = vi.spyOn(el.ajaxAction, 'generateRequest').mockImplementation(() => {});
    await el.selectedActionForm.setData({ name: 'New name' });

    await el.doAction();

    expect(request).toHaveBeenCalled();
    expect(el.ajaxAction.data).toEqual({ type: 'ChangeName', relatedIds: [1], data: { name: 'New name' } });
  });

  it('hands the validation schema of the action to its form', async () => {
    const el = await createValidatingActions();
    const request = vi.spyOn(el.ajaxAction, 'generateRequest').mockImplementation(() => {});
    el.validationSchemas = { ChangeName: { name: 'minLength:5' } };
    el.validationMessages = { minLength: 'Five or more' };
    await el.selectedActionForm.setData({ name: 'Ana' });

    await el.doAction();

    expect(request).not.toHaveBeenCalled();
    expect(el.selectedActionForm.validationOperation).toBe('ChangeName');
    expect(el.selectedActionForm.shadowRoot.querySelector('dile-input').message).toBe('Five or more');
  });
});
