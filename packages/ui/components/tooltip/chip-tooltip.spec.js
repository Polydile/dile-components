import { describe, it, expect, afterEach } from 'vitest';
import './chip-tooltip.js';

describe('dile-chip-tooltip', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderChipTooltip(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-chip-tooltip');
    await el.updateComplete;
    return el;
  }

  it('renders the label inside a dile-tooltip with the message', async () => {
    const el = await renderChipTooltip('<dile-chip-tooltip label="Info" message="More info here"></dile-chip-tooltip>');
    const tooltip = el.shadowRoot.querySelector('dile-tooltip');

    expect(tooltip).toBeTruthy();
    expect(tooltip.getAttribute('tooltip')).toBe('More info here');
    expect(el.shadowRoot.querySelector('.label').textContent.trim()).toBe('Info');
  });

  it('defaults the position to bottom', async () => {
    const el = await renderChipTooltip('<dile-chip-tooltip message="Info"></dile-chip-tooltip>');
    expect(el.position).toBe('bottom');
  });
});

describe('dile-chip-tooltip default icon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to "material.info", passes it to the inner dile-icon and its icon element is defined', async () => {
    document.body.innerHTML = '<dile-chip-tooltip></dile-chip-tooltip>';
    const el = document.body.querySelector('dile-chip-tooltip');
    await el.updateComplete;
    expect(el.icon).toBe('material.info');

    const dileIcon = el.shadowRoot.querySelector('dile-icon.info');
    await dileIcon.updateComplete;
    expect(dileIcon.icon).toBe('material.info');
    const iconlib = dileIcon.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.info');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-info')).toBeTruthy();
    expect(customElements.get('dile-material-icon-info')).toBeTruthy();
  });

  it('accepts another family.name string from the attribute', async () => {
    document.body.innerHTML = '<dile-chip-tooltip icon="material.close"></dile-chip-tooltip>';
    const el = document.body.querySelector('dile-chip-tooltip');
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon.info');
    await dileIcon.updateComplete;
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('material.close');
  });
});
