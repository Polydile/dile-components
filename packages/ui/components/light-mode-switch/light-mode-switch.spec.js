import { describe, it, expect, afterEach } from 'vitest';
import './light-mode-switch.js';

describe('dile-light-mode-switch', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.removeItem('dile_light_mode_switch_state');
    document.documentElement.classList.remove('dark-theme', 'my-dark');
  });

  async function renderLightModeSwitch(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-light-mode-switch');
    await el.updateComplete;
    return el;
  }

  it('renders an icon and a switch', async () => {
    const el = await renderLightModeSwitch('<dile-light-mode-switch></dile-light-mode-switch>');
    expect(el.shadowRoot.querySelector('dile-icon')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-switch')).toBeTruthy();
  });

  it('toggles darkMode and reflects the attribute', async () => {
    const el = await renderLightModeSwitch('<dile-light-mode-switch></dile-light-mode-switch>');
    const initial = el.darkMode;

    el.toggle();
    await el.updateComplete;

    expect(el.darkMode).toBe(!initial);
    expect(el.hasAttribute('darkMode')).toBe(!initial);
  });

  it('starts in dark mode when <html> has the default darkModeClass and nothing is stored', async () => {
    document.documentElement.classList.add('dark-theme');
    const el = await renderLightModeSwitch('<dile-light-mode-switch></dile-light-mode-switch>');
    expect(el.darkMode).toBe(true);
  });

  it('reads the initial state from a custom darkModeClass when nothing is stored', async () => {
    document.documentElement.classList.add('my-dark');
    const el = await renderLightModeSwitch('<dile-light-mode-switch darkmodeclass="my-dark"></dile-light-mode-switch>');
    expect(el.darkMode).toBe(true);
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });

  it('starts in light mode with a custom darkModeClass that <html> does not have', async () => {
    document.documentElement.classList.add('dark-theme');
    const el = await renderLightModeSwitch('<dile-light-mode-switch darkmodeclass="my-dark"></dile-light-mode-switch>');
    expect(el.darkMode).toBe(false);
  });

  it('prefers the stored state over the class of <html>', async () => {
    localStorage.setItem('dile_light_mode_switch_state', 'light');
    document.documentElement.classList.add('my-dark');
    const el = await renderLightModeSwitch('<dile-light-mode-switch darkmodeclass="my-dark"></dile-light-mode-switch>');
    expect(el.darkMode).toBe(false);
    expect(document.documentElement.classList.contains('my-dark')).toBe(false);
  });

  describe('accessible name', () => {
    async function renderControl(html) {
      const el = await renderLightModeSwitch(html);
      const innerSwitch = el.shadowRoot.querySelector('dile-switch');
      await innerSwitch.updateComplete;
      return { el, innerSwitch, control: innerSwitch.shadowRoot.querySelector('[role="switch"]') };
    }

    it('is "Dark mode" by default, whatever the state is', async () => {
      const { el, innerSwitch, control } = await renderControl('<dile-light-mode-switch></dile-light-mode-switch>');
      expect(control.getAttribute('aria-label')).toBe('Dark mode');
      expect(control.getAttribute('aria-checked')).toBe('false');

      el.toggle();
      await el.updateComplete;
      await innerSwitch.updateComplete;
      expect(control.getAttribute('aria-label')).toBe('Dark mode');
      expect(control.getAttribute('aria-checked')).toBe('true');
    });

    it('is translated to the language of the element', async () => {
      const { control } = await renderControl('<dile-light-mode-switch lang="es"></dile-light-mode-switch>');
      expect(control.getAttribute('aria-label')).toBe('Modo oscuro');
    });

    it('can be changed with accessibleLabel', async () => {
      const { control } = await renderControl('<dile-light-mode-switch accessibleLabel="Night theme"></dile-light-mode-switch>');
      expect(control.getAttribute('aria-label')).toBe('Night theme');
    });
  });
});
