import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './spinner-modal.js';
import '../modal/modal.js';

describe('dile-spinner-modal', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSpinnerModal(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-spinner-modal');
    await el.updateComplete;
    return el;
  }

  const dialogOf = (el) => el.shadowRoot.querySelector('dialog');

  it('renders nothing visible when inactive', async () => {
    const el = await renderSpinnerModal('<dile-spinner-modal></dile-spinner-modal>');
    expect(dialogOf(el).open).toBe(false);
    expect(el.shadowRoot.querySelector('dile-spinner')).toBeNull();
  });

  it('opens a modal dialog with a spinner when active', async () => {
    const el = await renderSpinnerModal('<dile-spinner-modal active></dile-spinner-modal>');
    expect(dialogOf(el).matches(':modal')).toBe(true);
    expect(el.shadowRoot.querySelector('dile-spinner')).toBeTruthy();
  });

  it('closes the dialog when it becomes inactive', async () => {
    const el = await renderSpinnerModal('<dile-spinner-modal active></dile-spinner-modal>');
    el.active = false;
    await el.updateComplete;
    expect(dialogOf(el).open).toBe(false);
  });

  it('does not close with Escape', async () => {
    const el = await renderSpinnerModal('<dile-spinner-modal active></dile-spinner-modal>');
    await userEvent.keyboard('{Escape}');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(dialogOf(el).matches(':modal')).toBe(true);
  });

  it('blocks an opened dile-modal under it', async () => {
    document.body.innerHTML = '<dile-modal><button id="inside">Inside</button></dile-modal><dile-spinner-modal></dile-spinner-modal>';
    const modal = document.querySelector('dile-modal');
    const spinner = document.querySelector('dile-spinner-modal');
    await modal.updateComplete;
    await spinner.updateComplete;
    modal.open();

    spinner.active = true;
    await spinner.updateComplete;
    const inside = document.getElementById('inside');
    inside.focus();
    expect(document.activeElement).not.toBe(inside);

    spinner.active = false;
    await spinner.updateComplete;
    inside.focus();
    expect(document.activeElement).toBe(inside);
  });
});
