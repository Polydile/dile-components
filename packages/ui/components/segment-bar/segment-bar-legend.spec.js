import { afterEach, describe, expect, it } from 'vitest';
import './segment-bar-legend.js';

describe('dile-segment-bar-legend', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a named list with the look and the text of each item', async () => {
    document.body.innerHTML = `
      <dile-segment-bar-legend
        label="Legend"
        style="--dile-segment-bar-success-color: rgb(1, 2, 3)"
        items='[{"text": "Work", "tone": "success"}, {"text": "Pending", "color": "rgb(4, 5, 6)", "striped": true}]'
      ></dile-segment-bar-legend>`;
    const el = document.querySelector('dile-segment-bar-legend');
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('ul').getAttribute('aria-label')).toBe('Legend');
    expect([...el.shadowRoot.querySelectorAll('li')].map((item) => item.textContent.trim())).toEqual(['Work', 'Pending']);
    const [work, pending] = [...el.shadowRoot.querySelectorAll('[part="swatch"]')].map((swatch) => getComputedStyle(swatch));
    expect(work.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(work.backgroundImage).toBe('none');
    expect(pending.backgroundColor).toBe('rgb(4, 5, 6)');
    expect(pending.backgroundImage).not.toBe('none');
  });
});
