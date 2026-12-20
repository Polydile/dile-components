import { describe, it, expect, afterEach } from 'vitest';
import './otp-input.js';

describe('dile-otp-input', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderOtpInput(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-otp-input');
    await el.updateComplete;
    return el;
  }

  it('renders one input box per digit', async () => {
    const el = await renderOtpInput('<dile-otp-input name="code" length="4"></dile-otp-input>');

    expect(el.shadowRoot.querySelectorAll('input').length).toBe(4);
  });

  it('renders the slotted-in value across the boxes', async () => {
    const el = await renderOtpInput('<dile-otp-input length="4" value="12"></dile-otp-input>');
    const boxes = el.shadowRoot.querySelectorAll('input');

    expect(boxes[0].value).toBe('1');
    expect(boxes[1].value).toBe('2');
    expect(boxes[2].value).toBe('');
  });

  it('dispatches dile-otp-input-completed when the last box is filled', async () => {
    const el = await renderOtpInput('<dile-otp-input name="code" length="2"></dile-otp-input>');
    let detail = null;
    el.addEventListener('dile-otp-input-completed', (e) => { detail = e.detail; });

    el.value = '12';
    await el.updateComplete;

    expect(detail).toEqual({ name: 'code', value: '12' });
  });

  it('sets aria-invalid and links the message with aria-describedby on every box', async () => {
    const el = await renderOtpInput('<dile-otp-input length="3" errored message="Wrong code"></dile-otp-input>');
    const message = el.shadowRoot.querySelector('.message');

    el.shadowRoot.querySelectorAll('input').forEach((box) => {
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(box.getAttribute('aria-describedby')).toBe(message.id);
    });

    el.clearError();
    await el.updateComplete;
    el.shadowRoot.querySelectorAll('input').forEach((box) => {
      expect(box.hasAttribute('aria-invalid')).toBe(false);
      expect(box.hasAttribute('aria-describedby')).toBe(false);
    });
  });
});

describe('dile-otp-input required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator and sets aria-required on every box', async () => {
    document.body.innerHTML = '<dile-otp-input label="Code" required></dile-otp-input>';
    const el = document.body.querySelector('dile-otp-input');
    await el.updateComplete;
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
    const boxes = [...el.shadowRoot.querySelectorAll('input')];
    expect(boxes.length).toBeGreaterThan(0);
    expect(boxes.every((box) => box.getAttribute('aria-required') === 'true')).toBe(true);
  });

});

describe('dile-otp-input enter event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches dile-enter-pressed and the deprecated enter-pressed on Enter', async () => {
    document.body.innerHTML = '<dile-otp-input></dile-otp-input>';
    const el = document.body.querySelector('dile-otp-input');
    await el.updateComplete;
    const events = [];
    el.addEventListener('dile-enter-pressed', () => events.push('dile-enter-pressed'));
    el.addEventListener('enter-pressed', () => events.push('enter-pressed'));

    el.shadowRoot.querySelector('input').dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', keyCode: 13, which: 13 }));

    expect(events).toEqual(['dile-enter-pressed', 'enter-pressed']);
  });
});

describe('dile-otp-input disabled background', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can be customized', async () => {
    document.body.innerHTML = '<dile-otp-input disabled></dile-otp-input>';
    const el = document.body.querySelector('dile-otp-input');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('input'));
    expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
    el.style.setProperty('--dile-otp-input-disabled-background-color', 'rgb(1, 2, 3)');
    expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('dile-otp-input disabled text color', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is softer than the normal one and can be customized', async () => {
    document.body.innerHTML = '<dile-otp-input disabled></dile-otp-input>';
    const el = document.body.querySelector('dile-otp-input');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('input'));
    expect(field.color).toBe('color(srgb 0.188235 0.188235 0.188235 / 0.72)');
    el.style.setProperty('--dile-otp-input-disabled-color', 'rgb(1, 2, 3)');
    expect(field.color).toBe('rgb(1, 2, 3)');
  });
});
