import { describe, it, expect, afterEach } from 'vitest';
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

    expect(el.feedback.shadowRoot.textContent).toContain(el.emptyTextMessage);
  });

  it('builds the default label and wrong text message from confirmationText', async () => {
    const el = await renderConfirmText('<dile-confirm-text confirmationtext="DELETE">Confirm</dile-confirm-text>');
    expect(el.inputLabel).toContain('DELETE');
    expect(el.wrongTextMessage).toContain('DELETE');
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('DELETE');
  });

  it('updates the default texts when confirmationText changes later', async () => {
    const el = await renderConfirmText('<dile-confirm-text>Confirm</dile-confirm-text>');
    expect(el.inputLabel).toContain('CONFIRM');
    el.confirmationText = 'ARCHIVE';
    await el.updateComplete;
    expect(el.inputLabel).toContain('ARCHIVE');
    expect(el.inputLabel).not.toContain('CONFIRM');
    expect(el.wrongTextMessage).toContain('ARCHIVE');
    expect(el.shadowRoot.querySelector('dile-input').label).toContain('ARCHIVE');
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
