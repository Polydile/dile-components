import { describe, it, expect, afterEach } from 'vitest';
import './textarea.js';

describe('dile-textarea', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderTextarea(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-textarea');
    await el.updateComplete;
    return el;
  }

  it('has a readable placeholder by default, and a customizable one', async () => {
    const el = await renderTextarea('<dile-textarea placeholder="Write here"></dile-textarea>');
    const color = () => getComputedStyle(el.shadowRoot.querySelector('textarea'), '::placeholder').color;
    expect(color()).toBe('rgb(102, 102, 102)');
    el.style.setProperty('--dile-textarea-placeholder-color', 'rgb(1, 2, 3)');
    expect(color()).toBe('rgb(1, 2, 3)');
  });

  it('renders a native textarea with the initial value', async () => {
    const el = await renderTextarea('<dile-textarea name="bio" value="Hello"></dile-textarea>');
    const textarea = el.shadowRoot.querySelector('textarea');

    expect(textarea).toBeTruthy();
    expect(textarea.value).toBe('Hello');
  });

  it('updates the value property on input', async () => {
    const el = await renderTextarea('<dile-textarea name="bio"></dile-textarea>');
    const textarea = el.shadowRoot.querySelector('textarea');
    textarea.value = 'New text';
    textarea.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('New text');
  });

  it('renders the label when provided', async () => {
    const el = await renderTextarea('<dile-textarea name="bio" label="Bio"></dile-textarea>');
    const label = el.shadowRoot.querySelector('label');
    expect(label.textContent.trim()).toBe('Bio');
  });

  it('has autocomplete on by default and off with disableAutocomplete', async () => {
    const el = await renderTextarea('<dile-textarea></dile-textarea>');
    const textarea = el.shadowRoot.querySelector('textarea');
    expect(textarea.getAttribute('autocomplete')).toBe('on');
    el.disableAutocomplete = true;
    await el.updateComplete;
    expect(textarea.getAttribute('autocomplete')).toBe('off');
  });

  it('reads disableautocomplete as an attribute', async () => {
    const el = await renderTextarea('<dile-textarea disableautocomplete></dile-textarea>');
    expect(el.shadowRoot.querySelector('textarea').getAttribute('autocomplete')).toBe('off');
  });

  it('renders the labelRight text only when it is set', async () => {
    const el = await renderTextarea('<dile-textarea></dile-textarea>');
    expect(el.shadowRoot.querySelector('.labelright')).toBeNull();
    el.labelRight = 'words';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.labelright').textContent).toBe('words');
  });

  it('lets Enter go through, as a new line', async () => {
    const el = await renderTextarea('<dile-textarea></dile-textarea>');
    const event = new KeyboardEvent('keypress', { key: 'Enter', bubbles: true, cancelable: true });
    el.shadowRoot.querySelector('textarea').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

});

describe('dile-textarea required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator and sets aria-required on the textarea', async () => {
    document.body.innerHTML = '<dile-textarea label="Notes" required></dile-textarea>';
    const el = document.body.querySelector('dile-textarea');
    await el.updateComplete;
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
    expect(el.shadowRoot.querySelector('textarea').getAttribute('aria-required')).toBe('true');
  });

});

describe('dile-textarea error announcement', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('has no aria-invalid nor aria-describedby by default', async () => {
    document.body.innerHTML = '<dile-textarea label="Notes"></dile-textarea>';
    const el = document.body.querySelector('dile-textarea');
    await el.updateComplete;
    const textarea = el.shadowRoot.querySelector('textarea');
    expect(textarea.hasAttribute('aria-invalid')).toBe(false);
    expect(textarea.hasAttribute('aria-describedby')).toBe(false);
  });

  it('sets aria-invalid when errored and links the message with aria-describedby', async () => {
    document.body.innerHTML = '<dile-textarea label="Notes"></dile-textarea>';
    const el = document.body.querySelector('dile-textarea');
    el.errored = true;
    el.message = 'Notes are too short';
    await el.updateComplete;
    const textarea = el.shadowRoot.querySelector('textarea');
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    const message = el.shadowRoot.getElementById(textarea.getAttribute('aria-describedby'));
    expect(message.textContent.trim()).toBe('Notes are too short');
  });

  it('links a non error message too, without aria-invalid', async () => {
    document.body.innerHTML = '<dile-textarea label="Notes" message="Max 500 characters"></dile-textarea>';
    const el = document.body.querySelector('dile-textarea');
    await el.updateComplete;
    const textarea = el.shadowRoot.querySelector('textarea');
    expect(textarea.hasAttribute('aria-invalid')).toBe(false);
    expect(textarea.getAttribute('aria-describedby')).toBeTruthy();
  });
});

describe('dile-textarea disabled text color', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is softer than the normal one and can be customized', async () => {
    document.body.innerHTML = '<dile-textarea disabled value="a"></dile-textarea>';
    const el = document.body.querySelector('dile-textarea');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('textarea'));
    expect(field.color).toBe('color(srgb 0 0 0 / 0.6)');
    el.style.setProperty('--dile-textarea-disabled-color', 'rgb(1, 2, 3)');
    expect(field.color).toBe('rgb(1, 2, 3)');
  });
});
