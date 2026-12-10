import { describe, it, expect, afterEach } from 'vitest';
import './hamburger.js';

describe('dile-hamburger', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderHamburger(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-hamburger');
    await el.updateComplete;
    return el;
  }

  it('renders a button without the is-active class by default', async () => {
    const el = await renderHamburger('<dile-hamburger></dile-hamburger>');
    const button = el.shadowRoot.querySelector('button.hamburger');
    expect(button).toBeTruthy();
    expect(button.classList.contains('is-active')).toBe(false);
  });

  it('adds the is-active class when active is set', async () => {
    const el = await renderHamburger('<dile-hamburger active></dile-hamburger>');
    const button = el.shadowRoot.querySelector('button.hamburger');
    expect(button.classList.contains('is-active')).toBe(true);
  });

  it('exposes the state in the aria-expanded of the button', async () => {
    const el = await renderHamburger('<dile-hamburger></dile-hamburger>');
    const button = el.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    el.active = true;
    await el.updateComplete;
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('names the button with a default text in the language of the page', async () => {
    const el = await renderHamburger('<dile-hamburger></dile-hamburger>');
    expect(el.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Navigation menu');

    const spanish = await renderHamburger('<div lang="es"><dile-hamburger></dile-hamburger></div>');
    expect(spanish.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Menú de navegación');
  });

  it('names the button with accessibleLabel', async () => {
    const el = await renderHamburger('<dile-hamburger accessiblelabel="Filters"></dile-hamburger>');
    expect(el.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Filters');
  });
});
