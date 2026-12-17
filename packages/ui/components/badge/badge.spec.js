import { afterEach, describe, expect, it } from 'vitest';
import { html } from 'lit';
import '@dile/iconlib/lucide-icons/check.js';
import './badge.js';

async function createBadge(attributes = '', text = 'Pending', style = '') {
  document.body.innerHTML = `<div style="${style}"><dile-badge ${attributes}>${text}</dile-badge></div>`;
  const el = document.querySelector('dile-badge');
  await el.updateComplete;
  return el;
}

const pillOf = (el) => el.shadowRoot.querySelector('[part="badge"]');
const DARK = '--dile-background-color: #1e1e1e; --dile-on-background-color: #fff; --dile-alert-success-color: #33cc55; --dile-alert-error-color: #ff6a6a; --dile-alert-neutral-color: #58c0da';

// Resolves any computed color, like color(srgb ...), to its RGB channels.
function rgb(color) {
  const context = document.createElement('canvas').getContext('2d');
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function luminance(color) {
  const [r, g, b] = rgb(color).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastOf(el) {
  const { color, backgroundColor } = getComputedStyle(pillOf(el));
  const [light, dark] = [luminance(color), luminance(backgroundColor)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

describe('dile-badge', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the slotted text, without mark or anything interactive', async () => {
    const el = await createBadge();
    expect(el.shadowRoot.querySelector('slot').assignedNodes()[0].textContent).toBe('Pending');
    expect(el.shadowRoot.querySelector('.dot, dile-icon, button, a, [tabindex]')).toBeNull();
  });

  it('has a different background in each tone, and neutral by default or with an unknown one', async () => {
    const background = async (attributes) => getComputedStyle(pillOf(await createBadge(attributes))).backgroundColor;
    const tones = ['neutral', 'success', 'warning', 'error', 'info'];
    const colors = [];
    for (const tone of tones) {
      colors.push(await background(`tone="${tone}"`));
    }
    expect(new Set(colors).size).toBe(tones.length);
    expect(await background('')).toBe(colors[0]);
    expect(await background('tone="other"')).toBe(colors[0]);
  });

  it('has enough contrast in every tone, in light and dark themes', async () => {
    for (const style of ['', DARK]) {
      for (const tone of ['neutral', 'success', 'warning', 'error', 'info']) {
        expect(contrastOf(await createBadge(`tone="${tone}"`, 'Text', style)), `${tone} ${style}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('shows a dot, or an icon hidden from screen readers', async () => {
    expect((await createBadge('dot')).shadowRoot.querySelector('.dot')).not.toBeNull();

    const el = await createBadge('dot icon="lucide.check"');
    expect(el.shadowRoot.querySelector('.dot')).toBeNull();
    const icon = el.shadowRoot.querySelector('dile-icon');
    expect(icon.icon).toBe('lucide.check');
    expect(icon.getAttribute('aria-hidden')).toBe('true');

    el.icon = html`<svg class="custom"></svg>`;
    await el.updateComplete;
    await icon.updateComplete;
    expect(icon.shadowRoot.querySelector('.custom')).not.toBeNull();
  });

  it('cuts a text that does not fit', async () => {
    const el = await createBadge('dot', 'A very long status that does not fit', 'width: 100px');
    expect(el.offsetWidth).toBe(100);
    const text = el.shadowRoot.querySelector('.text');
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
  });

  it('uses the custom properties', async () => {
    const el = await createBadge('tone="info" style="--dile-badge-background-color: rgb(1, 2, 3); --dile-badge-text-color: rgb(4, 5, 6)"');
    expect(getComputedStyle(pillOf(el)).backgroundColor).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(pillOf(el)).color).toBe('rgb(4, 5, 6)');
  });
});
