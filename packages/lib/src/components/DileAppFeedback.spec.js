import { describe, it, expect, afterEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { feedbackSlice, startLoading } from '../redux/feedback-slice.js';
import { DileFeedback } from '../lib/DileFeedback.js';
import { DileAppFeedback } from './DileAppFeedback.js';

const store = configureStore({ reducer: { feedback: feedbackSlice.reducer } });
customElements.define('test-app-toast', DileAppFeedback(store));
const feedback = new (DileFeedback(store)(class {}))();

describe('DileAppFeedback', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  // Spies on the toasts of each instance from its first render, when it would show the stored message.
  async function renderToast() {
    const original = customElements.get('dile-toast').prototype.open;
    const open = vi.fn();
    const el = document.createElement('test-app-toast');
    vi.spyOn(customElements.get('dile-toast').prototype, 'open').mockImplementation(function (...args) {
      if (this.getRootNode().host === el) {
        open(...args);
      }
      return original.apply(this, args);
    });
    document.body.appendChild(el);
    await el.updateComplete;
    return { el, open };
  }

  it('does not show the message that was already in the store when it connects', async () => {
    feedback.negativeFeedback('Your session has expired');
    const { el, open } = await renderToast();
    await el.updateComplete;
    expect(open).not.toHaveBeenCalled();
    expect(el.toast.messages).toHaveLength(0);
  });

  it('shows the messages dispatched after it connects', async () => {
    const { el, open } = await renderToast();
    feedback.positiveFeedback('Saved');
    await el.updateComplete;
    expect(open).toHaveBeenCalledWith('Saved', 'success');
  });

  it('opens a toast each time the same text is dispatched', async () => {
    const { el, open } = await renderToast();
    feedback.neutralFeedback('Hello');
    await el.updateComplete;
    feedback.neutralFeedback('Hello');
    await el.updateComplete;
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('does not show the message again on other store changes', async () => {
    const { el, open } = await renderToast();
    feedback.positiveFeedback('Saved');
    await el.updateComplete;
    store.dispatch(startLoading());
    await el.updateComplete;
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('does not repeat the previous message in a second instance', async () => {
    const { el: first, open: firstOpen } = await renderToast();
    feedback.negativeFeedback('Your session has expired');
    await first.updateComplete;
    expect(firstOpen).toHaveBeenCalledTimes(1);
    first.remove();

    vi.restoreAllMocks();
    const { el: second, open: secondOpen } = await renderToast();
    await second.updateComplete;
    expect(secondOpen).not.toHaveBeenCalled();

    feedback.positiveFeedback('Welcome');
    await second.updateComplete;
    expect(secondOpen).toHaveBeenCalledExactlyOnceWith('Welcome', 'success');
  });

  it('does not repeat the previous message when reconnected', async () => {
    const { el, open } = await renderToast();
    feedback.positiveFeedback('Saved');
    await el.updateComplete;
    el.remove();
    feedback.negativeFeedback('Dispatched while disconnected');
    document.body.appendChild(el);
    await el.updateComplete;
    expect(open).toHaveBeenCalledExactlyOnceWith('Saved', 'success');
  });
});
