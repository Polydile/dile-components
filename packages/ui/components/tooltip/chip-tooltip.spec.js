import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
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

describe('dile-chip-tooltip accessibility', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderChip(html) {
    document.body.innerHTML = `${html}<button id="after">After</button>`;
    const el = document.body.querySelector('dile-chip-tooltip');
    await new Promise((resolve) => setTimeout(resolve, 50));
    return el;
  }

  it('is a single tab stop, named by label and described by message', async () => {
    const el = await renderChip('<dile-chip-tooltip label="Info" message="More info here"></dile-chip-tooltip>');
    const chip = el.shadowRoot.querySelector('.chip');
    expect(chip.hasAttribute('aria-label')).toBe(false);
    expect(chip.getAttribute('aria-description')).toBe('More info here');

    await userEvent.keyboard('{Tab}');
    expect(el.shadowRoot.activeElement).toBe(chip);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement.id).toBe('after');
  });

  it('is named by message without label', async () => {
    const el = await renderChip('<dile-chip-tooltip message="More info here"></dile-chip-tooltip>');
    const chip = el.shadowRoot.querySelector('.chip');
    expect(chip.getAttribute('aria-label')).toBe('More info here');
    expect(chip.hasAttribute('aria-description')).toBe(false);
  });
});

describe('dile-chip-tooltip focus outline', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function focusedOutline(style) {
    document.body.innerHTML = `<dile-chip-tooltip style="${style}" label="Info" message="Help" tooltip="Help">Text</dile-chip-tooltip>`;
    await new Promise((resolve) => setTimeout(resolve, 50));
    await userEvent.keyboard('{Tab}');
    const target = document.body.firstElementChild.shadowRoot.querySelector('.chip');
    expect(target.matches(':focus-visible')).toBe(true);
    const { outlineStyle, outlineWidth, outlineColor, outlineOffset } = getComputedStyle(target);
    return [outlineStyle, outlineWidth, outlineColor, outlineOffset];
  }

  it('has a default and follows the theme color', async () => {
    expect(await focusedOutline('')).toEqual(['solid', '2px', 'rgb(48, 48, 48)', '2px']);
    expect((await focusedOutline('--dile-on-background-color: rgb(250, 250, 250)'))[2]).toBe('rgb(250, 250, 250)');
  });

  it('uses the custom properties', async () => {
    expect(await focusedOutline('--dile-tooltip-focus-outline-width: 4px; --dile-tooltip-focus-outline-color: rgb(1, 2, 3); --dile-tooltip-focus-outline-offset: 5px'))
      .toEqual(['solid', '4px', 'rgb(1, 2, 3)', '5px']);
  });
});
