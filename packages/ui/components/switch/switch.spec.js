import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './switch.js';

describe('dile-switch', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSwitch(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-switch');
    await el.updateComplete;
    return el;
  }

  it('starts unchecked by default', async () => {
    const el = await renderSwitch('<dile-switch name="notify"></dile-switch>');
    expect(el.checked).toBe(false);
    expect(el.shadowRoot.querySelector('section button')).toBeTruthy();
  });

  it('toggles checked state and dispatches dile-switch-changed', async () => {
    const el = await renderSwitch('<dile-switch name="notify"></dile-switch>');
    let detail = null;
    el.addEventListener('dile-switch-changed', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('div').click();
    await el.updateComplete;

    expect(el.checked).toBe(true);
    expect(detail).toEqual({ checked: true, name: 'notify' });
  });
});

describe('dile-switch required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator after the label', async () => {
    document.body.innerHTML = '<dile-switch required>Notifications</dile-switch>';
    const el = document.body.querySelector('dile-switch');
    await el.updateComplete;
    await el.updateComplete;
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
  });

});

describe('dile-switch accessibility', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSwitch(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-switch');
    await el.updateComplete;
    await el.updateComplete;
    return el;
  }

  const control = (el) => el.shadowRoot.querySelector('[role="switch"]');

  it('exposes role="switch" and aria-checked on the focusable control', async () => {
    const el = await renderSwitch('<dile-switch>Notifications</dile-switch>');
    const sw = control(el);
    expect(sw).toBeTruthy();
    expect(sw.getAttribute('tabindex')).toBe('0');
    expect(sw.getAttribute('aria-checked')).toBe('false');

    el.checked = true;
    await el.updateComplete;
    expect(sw.getAttribute('aria-checked')).toBe('true');
  });

  it('is labelled by the slotted text', async () => {
    const el = await renderSwitch('<dile-switch>Notifications</dile-switch>');
    const labelId = control(el).getAttribute('aria-labelledby');
    const slot = el.shadowRoot.getElementById(labelId).querySelector('slot');
    const text = slot.assignedNodes().map((n) => n.textContent).join('').trim();
    expect(text).toBe('Notifications');
  });

  it('is labelled by the reactive labels', async () => {
    const el = await renderSwitch('<dile-switch useReactiveLabels checkedLabel="On" uncheckedLabel="Off"></dile-switch>');
    const labelId = control(el).getAttribute('aria-labelledby');
    const label = el.shadowRoot.getElementById(labelId);
    expect(label.textContent.trim()).toBe('Off');
    el.checked = true;
    await el.updateComplete;
    expect(label.textContent.trim()).toBe('On');
  });

  it('has no aria-labelledby without a label', async () => {
    const el = await renderSwitch('<dile-switch></dile-switch>');
    expect(control(el).hasAttribute('aria-labelledby')).toBe(false);
  });

  it('is named by accessibleLabel and described by the reactive label', async () => {
    const el = await renderSwitch('<dile-switch useReactiveLabels checkedLabel="Yes" uncheckedLabel="No" accessibleLabel="Published"></dile-switch>');
    const sw = control(el);
    const description = () => el.shadowRoot.getElementById(sw.getAttribute('aria-describedby')).textContent.trim();
    expect(sw.getAttribute('aria-label')).toBe('Published');
    expect(sw.hasAttribute('aria-labelledby')).toBe(false);
    expect(description()).toBe('No');

    el.checked = true;
    await el.updateComplete;
    expect(sw.getAttribute('aria-label')).toBe('Published');
    expect(description()).toBe('Yes');
  });

  it('keeps the reactive label in the description when there is a message', async () => {
    const el = await renderSwitch('<dile-switch useReactiveLabels checkedLabel="Yes" uncheckedLabel="No" accessibleLabel="Published" message="Wrong"></dile-switch>');
    const [label, message] = control(el).getAttribute('aria-describedby').split(' ').map((id) => el.shadowRoot.getElementById(id));
    expect(label.textContent.trim()).toBe('No');
    expect(message.getAttribute('message')).toBe('Wrong');
  });

  it('is named by accessibleLabel without a label', async () => {
    const el = await renderSwitch('<dile-switch accessibleLabel="Published"></dile-switch>');
    expect(control(el).getAttribute('aria-label')).toBe('Published');
    expect(control(el).hasAttribute('aria-describedby')).toBe(false);
  });

  it('ignores accessibleLabel when there is slotted text', async () => {
    const el = await renderSwitch('<dile-switch accessibleLabel="Published">Notifications</dile-switch>');
    expect(control(el).hasAttribute('aria-label')).toBe(false);
    expect(control(el).hasAttribute('aria-labelledby')).toBe(true);
  });

  it('marks disabled and required states', async () => {
    const el = await renderSwitch('<dile-switch disabled required>Terms</dile-switch>');
    const sw = control(el);
    expect(sw.getAttribute('aria-disabled')).toBe('true');
    expect(sw.getAttribute('tabindex')).toBe('-1');
    expect(sw.getAttribute('aria-required')).toBe('true');
  });

  it('sets aria-invalid and links the message with aria-describedby', async () => {
    const el = await renderSwitch('<dile-switch>Terms</dile-switch>');
    const sw = control(el);
    expect(sw.hasAttribute('aria-invalid')).toBe(false);
    expect(sw.hasAttribute('aria-describedby')).toBe(false);

    el.errored = true;
    el.message = 'You must accept the terms';
    await el.updateComplete;

    expect(sw.getAttribute('aria-invalid')).toBe('true');
    const message = el.shadowRoot.getElementById(sw.getAttribute('aria-describedby'));
    expect(message).toBeTruthy();
    expect(message.getAttribute('message')).toBe('You must accept the terms');
  });

  it('toggles with Space and Enter from the keyboard', async () => {
    const el = await renderSwitch('<dile-switch>Notifications</dile-switch>');
    control(el).focus();

    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.checked).toBe(true);

    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });

  it('does not toggle from the keyboard when disabled', async () => {
    const el = await renderSwitch('<dile-switch disabled>Notifications</dile-switch>');
    control(el).focus();
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });
});
