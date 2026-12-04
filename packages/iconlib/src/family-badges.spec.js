import { afterEach, describe, expect, it } from 'vitest';
import '../dile-material-badge.js';
import '../dile-tabler-badge.js';
import '../dile-lucide-badge.js';
import '../dile-fontawesome-badge.js';
import '../dile-phosphor-badge.js';
import '../dile-remixicon-badge.js';

const badges = [
  { tag: 'dile-material-badge', iconTag: 'dile-material-icon' },
  { tag: 'dile-tabler-badge', iconTag: 'dile-tabler-icon' },
  { tag: 'dile-lucide-badge', iconTag: 'dile-lucide-icon' },
  { tag: 'dile-fontawesome-badge', iconTag: 'dile-fontawesome-icon' },
  { tag: 'dile-phosphor-badge', iconTag: 'dile-phosphor-icon' },
  { tag: 'dile-remixicon-badge', iconTag: 'dile-remixicon-icon' },
];

describe.each(badges)('$tag', ({ tag, iconTag }) => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function render(html) {
    document.body.innerHTML = html;
    return document.body.querySelector(tag);
  }

  const icon = (el) => el.shadowRoot.querySelector(iconTag).getAttribute('icon');
  const container = (el) => el.shadowRoot.querySelector('.badge-container');

  it('renders the icon and variant of the attributes', () => {
    const el = render(`<${tag} icon="star" variant="success">Ready</${tag}>`);
    expect(icon(el)).toBe('star');
    expect(container(el).classList.contains('variant-success')).toBe(true);
  });

  it('re-renders and reflects when icon is set as a property', () => {
    const el = render(`<${tag} icon="star">Ready</${tag}>`);
    el.icon = 'check';
    expect(icon(el)).toBe('check');
    expect(el.getAttribute('icon')).toBe('check');
  });

  it('re-renders and reflects when variant is set as a property', () => {
    const el = render(`<${tag} icon="star">Ready</${tag}>`);
    el.variant = 'danger';
    expect(container(el).classList.contains('variant-danger')).toBe(true);
    expect(el.getAttribute('variant')).toBe('danger');
    el.variant = null;
    expect(container(el).classList.contains('variant-danger')).toBe(false);
    expect(el.hasAttribute('variant')).toBe(false);
  });

  it('can be created with document.createElement and configured by properties', () => {
    const el = document.createElement(tag);
    el.icon = 'check';
    el.variant = 'soft';
    document.body.appendChild(el);
    expect(icon(el)).toBe('check');
    expect(container(el).classList.contains('variant-soft')).toBe(true);
  });

  it('does not observe rounded any more', () => {
    expect(customElements.get(tag).observedAttributes).toEqual(['icon', 'variant']);
  });
});
