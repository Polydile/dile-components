import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import './pulse.js';

async function createPulse(attributes = '') {
  document.body.innerHTML = `<dile-pulse ${attributes}><button>Save</button></dile-pulse>`;
  const el = document.querySelector('dile-pulse');
  await el.updateComplete;
  return el;
}

// Animations running on the wrapper of the slot and its ring, by keyframes name.
function animationsOf(el) {
  return Object.fromEntries(
    el.shadowRoot.querySelector('.pulse')
      .getAnimations({ subtree: true })
      .map((animation) => [animation.animationName, animation])
  );
}

function peakOf(el) {
  return animationsOf(el)['dile-pulse'].effect.getKeyframes().find((frame) => frame.offset === 0.5);
}

describe('dile-pulse', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the slotted content', async () => {
    const el = await createPulse();
    const [button] = el.shadowRoot.querySelector('slot').assignedElements();
    expect(button.textContent).toBe('Save');
  });

  it('pulses endlessly by default, with a scale and without a ring', async () => {
    const el = await createPulse();
    const animations = animationsOf(el);
    expect(Object.keys(animations)).toEqual(['dile-pulse']);
    const timing = animations['dile-pulse'].effect.getTiming();
    expect(timing.duration).toBe(1500);
    expect(timing.delay).toBe(0);
    expect(timing.iterations).toBe(Infinity);
    expect(peakOf(el).transform).toBe('scale(1.05)');
    expect(peakOf(el).opacity).toBe('1');
  });

  it('configures the effect through attributes', async () => {
    const el = await createPulse('scale="1.2" opacity="0.5" duration="800" delay="300" iterations="3"');
    const timing = animationsOf(el)['dile-pulse'].effect.getTiming();
    expect(timing.duration).toBe(800);
    expect(timing.delay).toBe(300);
    expect(timing.iterations).toBe(3);
    expect(peakOf(el).transform).toBe('scale(1.2)');
    expect(peakOf(el).opacity).toBe('0.5');
  });

  it('updates the effect when the properties change', async () => {
    const el = await createPulse();
    el.scale = 0.9;
    el.duration = 400;
    await el.updateComplete;
    expect(animationsOf(el)['dile-pulse'].effect.getTiming().duration).toBe(400);
    expect(peakOf(el).transform).toBe('scale(0.9)');
  });

  it('adds a ring synchronized with the pulse', async () => {
    const el = await createPulse('ring duration="900" delay="100" iterations="2"');
    const timing = animationsOf(el)['dile-pulse-ring'].effect.getTiming();
    expect(timing.duration).toBe(900);
    expect(timing.delay).toBe(100);
    expect(timing.iterations).toBe(2);
  });

  it('stops while disabled and starts again afterwards', async () => {
    const el = await createPulse('ring');
    el.disabled = true;
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(true);
    expect(animationsOf(el)).toEqual({});

    el.disabled = false;
    await el.updateComplete;
    expect(Object.keys(animationsOf(el)).sort()).toEqual(['dile-pulse', 'dile-pulse-ring']);
  });

  describe('hover', () => {
    const names = (el) => Object.keys(animationsOf(el)).sort();

    it('pulses only while the pointer is over the content', async () => {
      const el = await createPulse('hover ring');
      document.body.insertAdjacentHTML('beforeend', '<p style="margin-top: 100px">Outside</p>');
      await userEvent.hover(document.querySelector('p'));
      expect(names(el)).toEqual([]);

      await userEvent.hover(el);
      expect(names(el)).toEqual(['dile-pulse', 'dile-pulse-ring']);

      await userEvent.hover(document.querySelector('p'));
      expect(names(el)).toEqual([]);
    });

    it('pulses while the keyboard focus is inside', async () => {
      const el = await createPulse('hover');
      document.body.insertAdjacentHTML('beforeend', '<p style="margin-top: 100px">Outside</p>');
      await userEvent.hover(document.querySelector('p'));
      await userEvent.tab();
      await el.updateComplete;
      expect(document.activeElement).toBe(el.querySelector('button'));
      expect(names(el)).toEqual(['dile-pulse']);

      el.querySelector('button').blur();
      await el.updateComplete;
      expect(names(el)).toEqual([]);
    });

    it('does not keep pulsing after a click once the pointer leaves', async () => {
      const el = await createPulse('hover');
      document.body.insertAdjacentHTML('beforeend', '<p style="margin-top: 100px">Outside</p>');
      // force: the button is moving, so it is never stable for Playwright.
      await userEvent.click(el.querySelector('button'), { force: true });
      expect(document.activeElement).toBe(el.querySelector('button'));
      await userEvent.hover(document.querySelector('p'));
      expect(names(el)).toEqual([]);
    });

    it('does not pulse on hover while disabled', async () => {
      const el = await createPulse('hover disabled');
      await userEvent.hover(el);
      expect(names(el)).toEqual([]);
    });
  });

  it('shows the content at rest when the iterations finish', async () => {
    const el = await createPulse('opacity="0.2" duration="20" iterations="1"');
    const animation = animationsOf(el)['dile-pulse'];
    await animation?.finished;
    const styles = getComputedStyle(el.shadowRoot.querySelector('.pulse'));
    expect(styles.transform).toBe('none');
    expect(styles.opacity).toBe('1');
  });
});
