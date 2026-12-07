import { describe, it, expect, afterEach } from 'vitest';
import './floating-feedback.js';
import { doneIcon } from '@dile/icons/index.js';
import '@dile/iconlib/material-icons/done.js';

describe('dile-floating-feedback', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    const styles = document.getElementById('dile-floating-feedback-styles');
    if (styles) styles.remove();
  });

  async function renderFloatingFeedback(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-floating-feedback');
    await el.updateComplete;
    return el;
  }

  it('renders the slotted content', async () => {
    const el = await renderFloatingFeedback('<dile-floating-feedback feedback="Copied!"><button>Click</button></dile-floating-feedback>');
    expect(el.shadowRoot.querySelector('slot')).toBeTruthy();
    expect(el.textContent.trim()).toBe('Click');
  });

  it('creates a floating text element in the document body when shown', async () => {
    const el = await renderFloatingFeedback('<dile-floating-feedback feedback="Copied!"><button>Click</button></dile-floating-feedback>');
    el.show();

    expect(document.body.querySelector('.dile-floating-feedback-text')).toBeTruthy();
  });
});

describe('dile-floating-feedback icon kinds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    const styles = document.getElementById('dile-floating-feedback-styles');
    if (styles) styles.remove();
  });

  async function showWith(setup) {
    document.body.innerHTML = '<dile-floating-feedback feedback="Copied!"><button>Click</button></dile-floating-feedback>';
    const el = document.body.querySelector('dile-floating-feedback');
    setup(el);
    await el.updateComplete;
    el.show();
    const dileIcon = document.body.querySelector('.dile-floating-feedback-text dile-icon');
    if (dileIcon) await dileIcon.updateComplete;
    return dileIcon;
  }

  it('shows a family.name string icon, also set from the attribute', async () => {
    const dileIcon = await showWith((el) => el.setAttribute('icon', 'material.done'));
    const iconlib = dileIcon.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.done');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-done')).toBeTruthy();
  });

  it('shows a template icon', async () => {
    const dileIcon = await showWith((el) => { el.icon = doneIcon; });
    expect(dileIcon.shadowRoot.querySelector('svg')).toBeTruthy();
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib')).toBeNull();
  });

  it('shows no icon with hideIcon', async () => {
    const dileIcon = await showWith((el) => { el.icon = 'material.done'; el.hideIcon = true; });
    expect(dileIcon).toBeNull();
  });
});
