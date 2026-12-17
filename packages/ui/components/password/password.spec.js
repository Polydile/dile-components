import { describe, it, expect, afterEach } from 'vitest';
import './password.js';

describe('dile-password', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderPassword(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-password');
    await el.updateComplete;
    return el;
  }

  it('renders a password type input by default', async () => {
    const el = await renderPassword('<dile-password name="pwd"></dile-password>');
    const input = el.shadowRoot.querySelector('input');

    expect(input).toBeTruthy();
    expect(input.type).toBe('password');
  });

  it('inherits inputmode from dile-input, also with the password visible', async () => {
    const el = await renderPassword('<dile-password name="pin" inputmode="numeric" showPasswordToggle></dile-password>');
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.type).toBe('password');

    el.shadowRoot.querySelector('.password-toggle-btn').click();
    await el.updateComplete;
    expect(input.type).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('numeric');
  });

  it('toggles input type to text when the visibility toggle is shown and clicked', async () => {
    const el = await renderPassword('<dile-password name="pwd" showPasswordToggle></dile-password>');
    const toggle = el.shadowRoot.querySelector('.password-toggle-btn');
    expect(toggle).toBeTruthy();

    toggle.click();
    await el.updateComplete;

    expect(el.passwordVisible).toBe(true);
    expect(el.shadowRoot.querySelector('input').type).toBe('text');
  });

  it('supports the features inherited from dile-input', async () => {
    const el = await renderPassword('<dile-password accessiblelabel="Password" readonly labelRight="!" autocomplete="new-password" errored message="Too short"></dile-password>');
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('aria-label')).toBe('Password');
    expect(input.readOnly).toBe(true);
    expect(input.getAttribute('autocomplete')).toBe('new-password');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(el.shadowRoot.querySelector('.message').id);
    expect(el.shadowRoot.querySelector('.labelright').textContent).toBe('!');
  });

  it('disables the toggle button when an ancestor fieldset is disabled', async () => {
    document.body.innerHTML = '<fieldset disabled><dile-password showPasswordToggle></dile-password></fieldset>';
    const el = document.body.querySelector('dile-password');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('input').disabled).toBe(true);
    expect(el.shadowRoot.querySelector('.password-toggle-btn').disabled).toBe(true);
  });
});

describe('dile-password visibility event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches dile-password-visibility-changed and the deprecated password-visibility-changed', async () => {
    document.body.innerHTML = '<dile-password showPasswordToggle></dile-password>';
    const el = document.body.querySelector('dile-password');
    await el.updateComplete;
    const events = [];
    document.body.addEventListener('dile-password-visibility-changed', (e) => events.push(['dile-password-visibility-changed', e.detail.visible]));
    document.body.addEventListener('password-visibility-changed', (e) => events.push(['password-visibility-changed', e.detail.visible]));

    el._togglePasswordVisibility();

    expect(events).toEqual([['dile-password-visibility-changed', true], ['password-visibility-changed', true]]);
  });
});

describe('dile-password toggle labels', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('translates the accessible name of the toggle and accepts custom labels', async () => {
    document.body.innerHTML = '<dile-password showPasswordToggle lang="es"></dile-password><dile-password id="custom" showPasswordToggle showpasswordlabel="Ver"></dile-password>';
    const [es, custom] = document.body.querySelectorAll('dile-password');
    await es.updateComplete;
    await custom.updateComplete;
    const toggle = (el) => el.shadowRoot.querySelector('button[aria-label]') || el.shadowRoot.querySelector('[aria-label]');
    expect(toggle(es).getAttribute('aria-label')).toBe('Mostrar la contraseña');
    expect(toggle(custom).getAttribute('aria-label')).toBe('Ver');
    es._togglePasswordVisibility();
    await es.updateComplete;
    expect(toggle(es).getAttribute('aria-label')).toBe('Ocultar la contraseña');
  });
});
