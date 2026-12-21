import { describe, it, expect, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { feedbackSlice, modalMessage } from '../redux/feedback-slice.js';
import { DileFeedback } from '../lib/DileFeedback.js';
import { DileAppModalFeedback } from './DileAppModalFeedback.js';
import { FEEDBACK_ICONS } from '../lib/feedbackIcons.js';

const store = configureStore({ reducer: { feedback: feedbackSlice.reducer } });
customElements.define('test-app-modal', DileAppModalFeedback(store));
const feedback = new (DileFeedback(store)(class {}))();

describe('DileAppModalFeedback', () => {
  afterEach(() => {
    feedback.closeModalFeedback();
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('lang');
  });

  async function renderModal(html = '<test-app-modal></test-app-modal>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('test-app-modal');
    await el.updateComplete;
    return el;
  }

  async function settle(el) {
    await el.updateComplete;
    await el.elmodal.updateComplete;
  }

  const buttonText = (el) => el.shadowRoot.querySelector('.actions dile-button').textContent.trim();

  it('shows the message and the default close label in English', async () => {
    const el = await renderModal();
    feedback.modalFeedback('Saved');
    await settle(el);
    expect(el.elmodal.opened).toBe(true);
    expect(el.shadowRoot.querySelector('.message').textContent.trim()).toBe('Saved');
    expect(buttonText(el)).toBe('Close');
  });

  it('translates the default close label to the language of the page', async () => {
    const el = await renderModal('<div lang="es"><test-app-modal></test-app-modal></div>');
    feedback.modalFeedback('Guardado');
    await settle(el);
    expect(buttonText(el)).toBe('Cerrar');
  });

  it('keeps a label set on purpose', async () => {
    const el = await renderModal('<div lang="es"><test-app-modal></test-app-modal></div>');
    feedback.modalFeedback('Saved', 'Got it');
    await settle(el);
    expect(buttonText(el)).toBe('Got it');
  });

  it('keeps the icon name in the store, not a template', async () => {
    feedback.modalFeedback('Careful', undefined, 'warning');
    const message = store.getState().feedback.modalMessage;
    expect(message.icon).toBe('warning');
    expect(message.label).toBeUndefined();
  });

  it('renders the named icon with its class', async () => {
    const el = await renderModal();
    feedback.modalFeedback('Careful', undefined, 'warning');
    await settle(el);
    const icon = el.shadowRoot.querySelector('.icon dile-icon');
    expect(icon.icon).toBe(FEEDBACK_ICONS.warning.icon);
    expect(icon.classList.contains('warning')).toBe(true);
  });

  it('renders the icon of a modalMessage dispatched with a name', async () => {
    const el = await renderModal();
    store.dispatch(modalMessage({ message: 'Done', icon: 'success' }));
    await settle(el);
    const icon = el.shadowRoot.querySelector('.icon dile-icon');
    expect(icon.icon).toBe(FEEDBACK_ICONS.success.icon);
    expect(icon.classList.contains('success')).toBe(true);
  });

  it('does not open a modal that the store keeps as opened when it connects', async () => {
    feedback.modalFeedback('Old message');
    expect(store.getState().feedback.modalOpened).toBe(true);
    const el = await renderModal();
    await settle(el);
    expect(el.elmodal.opened).toBe(false);

    feedback.modalFeedback('New message');
    await settle(el);
    expect(el.elmodal.opened).toBe(true);
    expect(el.shadowRoot.querySelector('.message').textContent.trim()).toBe('New message');
  });

  it('does not reopen the previous modal in a second instance', async () => {
    const first = await renderModal();
    feedback.modalFeedback('Shown in the first one');
    await settle(first);
    expect(first.elmodal.opened).toBe(true);

    document.body.innerHTML = '';
    const second = await renderModal();
    await settle(second);
    expect(second.elmodal.opened).toBe(false);
  });

  it('closes when the store closes the modal', async () => {
    const el = await renderModal();
    feedback.modalFeedback('Saved');
    await settle(el);
    feedback.closeModalFeedback();
    await settle(el);
    expect(el.elmodal.opened).toBe(false);
  });

  it('passes iconlib names to dile-icon and renders no icon for unknown names', async () => {
    const el = await renderModal();
    feedback.modalFeedback('New', undefined, 'lucide.bell');
    await settle(el);
    expect(el.shadowRoot.querySelector('.icon dile-icon').icon).toBe('lucide.bell');

    feedback.modalFeedback('Typo', undefined, 'sucess');
    await settle(el);
    expect(el.shadowRoot.querySelector('.icon')).toBeNull();
  });
});
