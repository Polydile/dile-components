import { describe, it, expect, afterEach } from 'vitest';
import './progress-ring.js';

describe('dile-progress-ring', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderRing(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-progress-ring');
    await el.updateComplete;
    return el;
  }

  function dashOffset(el) {
    return Number(el.shadowRoot.querySelector('[part="indicator"]').style.strokeDashoffset);
  }

  it('exposes the progressbar role and the ARIA values', async () => {
    const el = await renderRing('<dile-progress-ring value="3" max="5" label="Uploading report.pdf"></dile-progress-ring>');

    expect(el.getAttribute('role')).toBe('progressbar');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(el.getAttribute('aria-valuemax')).toBe('5');
    expect(el.getAttribute('aria-valuenow')).toBe('3');
    expect(el.getAttribute('aria-label')).toBe('Uploading report.pdf');
    expect(el.shadowRoot.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });

  it('updates the ARIA values and removes the label when it is cleared', async () => {
    const el = await renderRing('<dile-progress-ring value="10" label="Upload"></dile-progress-ring>');
    el.value = 60;
    el.label = '';
    await el.updateComplete;

    expect(el.getAttribute('aria-valuenow')).toBe('60');
    expect(el.hasAttribute('aria-label')).toBe(false);
  });

  it('clamps out-of-range values', async () => {
    const el = await renderRing('<dile-progress-ring value="150"></dile-progress-ring>');
    expect(el.getAttribute('aria-valuenow')).toBe('100');
    expect(dashOffset(el)).toBe(0);

    el.value = -20;
    await el.updateComplete;
    expect(el.getAttribute('aria-valuenow')).toBe('0');
    expect(dashOffset(el)).toBe(100);
  });

  it('sets the dash offset from the value and max', async () => {
    const el = await renderRing('<dile-progress-ring value="0"></dile-progress-ring>');
    expect(dashOffset(el)).toBe(100);

    el.value = 50;
    await el.updateComplete;
    expect(dashOffset(el)).toBe(50);

    el.value = 100;
    await el.updateComplete;
    expect(dashOffset(el)).toBe(0);

    el.max = 200;
    await el.updateComplete;
    expect(dashOffset(el)).toBe(50);
  });

  it('shows the percentage only with showValue', async () => {
    const el = await renderRing('<dile-progress-ring value="1" max="3"></dile-progress-ring>');
    expect(el.shadowRoot.querySelector('[part="value"]').textContent.trim()).toBe('');

    el.showValue = true;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="value"]').textContent.trim()).toBe('33%');
  });

  it('replaces the percentage with the slotted content', async () => {
    const el = await renderRing('<dile-progress-ring value="3" max="5" show-value>3/5</dile-progress-ring>');
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.percentage')).toBeNull();
    const slot = el.shadowRoot.querySelector('slot');
    expect(slot.assignedNodes()[0].textContent).toBe('3/5');
  });
});
