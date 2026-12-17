import { describe, it, expect, afterEach } from 'vitest';
import './breadcrumbs.js';

describe('dile-breadcrumbs', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderBreadcrumbs(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-breadcrumbs');
    await el.updateComplete;
    return el;
  }

  it('renders slotted breadcrumb items', async () => {
    const el = await renderBreadcrumbs(`
      <dile-breadcrumbs>
        <dile-breadcrumbs-item href="/">Home</dile-breadcrumbs-item>
        <dile-breadcrumbs-item>Current</dile-breadcrumbs-item>
      </dile-breadcrumbs>
    `);
    expect(el.querySelectorAll('dile-breadcrumbs-item').length).toBe(2);
  });

  it('renders items from the items property', async () => {
    const el = await renderBreadcrumbs('<dile-breadcrumbs></dile-breadcrumbs>');
    el.items = [{ text: 'Home', href: '/' }, { text: 'Page' }];
    await el.updateComplete;

    expect(el.shadowRoot.querySelectorAll('dile-breadcrumbs-item').length).toBe(2);
  });

  const itemsOf = (el) => [...(el.items.length ? el.shadowRoot : el).querySelectorAll('dile-breadcrumbs-item')];

  async function currentsOf(el) {
    const items = itemsOf(el);
    await Promise.all(items.map((item) => item.updateComplete));
    return items.map((item) => item.shadowRoot.querySelector('a, button, span').getAttribute('aria-current'));
  }

  it('is a navigation landmark with a translated name, or the one of label', async () => {
    const el = await renderBreadcrumbs('<dile-breadcrumbs></dile-breadcrumbs>');
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('Breadcrumbs');
    el.label = 'You are here';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('You are here');

    const spanish = await renderBreadcrumbs('<dile-breadcrumbs lang="es"></dile-breadcrumbs>');
    expect(spanish.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('Ruta de navegación');
  });

  it('does not repeat the landmark inside a nav', async () => {
    const el = await renderBreadcrumbs('<nav><dile-breadcrumbs><dile-breadcrumbs-item>Home</dile-breadcrumbs-item></dile-breadcrumbs></nav>');
    expect(el.shadowRoot.querySelector('nav')).toBeNull();
    expect(el.shadowRoot.querySelector('slot').assignedElements()).toHaveLength(1);
  });

  it('keeps the items as children of the host in the layout', async () => {
    const el = await renderBreadcrumbs(`
      <dile-breadcrumbs style="display: flex; justify-content: space-between; width: 500px">
        <dile-breadcrumbs-item href="/">Home</dile-breadcrumbs-item>
        <dile-breadcrumbs-item>Current</dile-breadcrumbs-item>
      </dile-breadcrumbs>
    `);
    expect(itemsOf(el)[1].getBoundingClientRect().right).toBeCloseTo(el.getBoundingClientRect().right, 0);
  });

  it('marks the last item as the current page when it is plain text', async () => {
    const el = await renderBreadcrumbs(`
      <dile-breadcrumbs>
        <dile-breadcrumbs-item href="/">Home</dile-breadcrumbs-item>
        <dile-breadcrumbs-item>Section</dile-breadcrumbs-item>
        <dile-breadcrumbs-item>Current</dile-breadcrumbs-item>
      </dile-breadcrumbs>
    `);
    expect(await currentsOf(el)).toEqual([null, null, 'page']);

    el.items = [{ text: 'Home', href: '/' }, { text: 'Page' }];
    await el.updateComplete;
    expect(await currentsOf(el)).toEqual([null, 'page']);
  });

  it('marks a link or a named item only with current', async () => {
    const el = await renderBreadcrumbs('<dile-breadcrumbs></dile-breadcrumbs>');
    for (const last of [{ text: 'Page', href: '/page' }, { text: 'Page', name: 'page' }]) {
      el.items = [{ text: 'Home', href: '/' }, last];
      await el.updateComplete;
      expect(await currentsOf(el)).toEqual([null, null]);
      el.items = [{ text: 'Home', href: '/' }, { ...last, current: true }];
      await el.updateComplete;
      expect(await currentsOf(el)).toEqual([null, 'page']);
    }
  });

  it('updates the separators and the current page when the slotted items change', async () => {
    const el = await renderBreadcrumbs(`
      <dile-breadcrumbs>
        <dile-breadcrumbs-item>Home</dile-breadcrumbs-item>
      </dile-breadcrumbs>
    `);
    expect(await currentsOf(el)).toEqual(['page']);
    const item = document.createElement('dile-breadcrumbs-item');
    item.textContent = 'Page';
    el.append(item);
    await new Promise((resolve) => setTimeout(resolve));
    expect(await currentsOf(el)).toEqual([null, 'page']);
    expect(itemsOf(el).map((node) => node.classList.contains('separator'))).toEqual([false, true]);
  });
});
