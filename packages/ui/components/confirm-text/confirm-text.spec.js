import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './confirm-text.js';

describe('dile-confirm-text', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderConfirmText(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-confirm-text');
    await el.updateComplete;
    return el;
  }

  it('renders the title and an input to type the confirmation text', async () => {
    const el = await renderConfirmText('<dile-confirm-text heading="Delete item">This cannot be undone</dile-confirm-text>');
    expect(el.shadowRoot.querySelector('.title').textContent.trim()).toBe('Delete item');
    expect(el.shadowRoot.querySelector('dile-input')).toBeTruthy();
  });

  it('shows negative feedback when accepting with an empty text field', async () => {
    const el = await renderConfirmText('<dile-confirm-text>Confirm</dile-confirm-text>');
    el.shadowRoot.querySelector('.accept').click();
    await el.updateComplete;

    expect(el.feedback.shadowRoot.textContent).toContain('You have not typed anything in the text field');
  });

  async function wrongTextFeedback(el, text) {
    const input = el.shadowRoot.querySelector('dile-input');
    input.value = text;
    await input.updateComplete;
    el.shadowRoot.querySelector('.accept').click();
    await el.updateComplete;
    return el.feedback.message;
  }

  it('builds the default label and wrong text message from confirmationText', async () => {
    const el = await renderConfirmText('<dile-confirm-text confirmationtext="DELETE">Confirm</dile-confirm-text>');
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('DELETE');
    expect(await wrongTextFeedback(el, 'nope')).toContain('DELETE');
  });

  it('updates the default texts when confirmationText changes later', async () => {
    const el = await renderConfirmText('<dile-confirm-text>Confirm</dile-confirm-text>');
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('CONFIRM');
    el.confirmationText = 'ARCHIVE';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('ARCHIVE');
    expect(el.shadowRoot.querySelector('dile-input').label).not.toContain('CONFIRM');
    expect(await wrongTextFeedback(el, 'nope')).toContain('ARCHIVE');
  });

  it('translates the default texts to the language of the element', async () => {
    const el = await renderConfirmText('<dile-confirm-text lang="es">Confirmar</dile-confirm-text>');
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('CONFIRMAR');
    expect(el.shadowRoot.querySelector('.accept').textContent.trim()).toBe('Aceptar');
    expect(el.shadowRoot.querySelector('.cancel').textContent.trim()).toBe('Cancelar');
  });

  it('keeps the texts set by the user when confirmationText changes', async () => {
    const el = await renderConfirmText('<dile-confirm-text inputlabel="Custom label" wrongtextmessage="Custom error">Confirm</dile-confirm-text>');
    el.confirmationText = 'ARCHIVE';
    await el.updateComplete;
    expect(el.inputLabel).toBe('Custom label');
    expect(el.wrongTextMessage).toBe('Custom error');
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-confirm-text heading="My heading"></dile-confirm-text>';
    const el = document.body.querySelector('dile-confirm-text');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-confirm-text buttons', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('are native buttons, activated with the keyboard', async () => {
    document.body.innerHTML = '<dile-confirm-text>Sure?</dile-confirm-text>';
    const el = document.body.querySelector('dile-confirm-text');
    await el.updateComplete;
    const events = [];
    el.addEventListener('dile-confirm-accepted', () => events.push('accepted'));
    el.addEventListener('dile-confirm-cancelled', () => events.push('cancelled'));
    el.open();

    el.shadowRoot.getElementById('eltext').value = 'CONFIRM';
    el.shadowRoot.querySelector('button.accept').focus();
    await userEvent.keyboard('{Enter}');
    el.open();
    el.shadowRoot.querySelector('button.cancel').focus();
    await userEvent.keyboard('{Enter}');

    expect(events).toEqual(['accepted', 'cancelled']);
  });
});
