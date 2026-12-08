import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { DileNudgeMixin, nudgeAnimationNames, parseNudgeIntensity } from './DileNudgeMixin.js';

class NudgeTestElement extends DileNudgeMixin(LitElement) {
  render() {
    return html`<div class="inner">Move me</div>`;
  }
}

class NudgeInnerElement extends DileNudgeMixin(LitElement) {
  static properties = { showTarget: { type: Boolean } };

  constructor() {
    super();
    this.showTarget = false;
  }

  get nudgeTarget() {
    return this.shadowRoot.querySelector('.late-target');
  }

  render() {
    return this.showTarget ? html`<div class="late-target">Now I exist</div>` : html``;
  }
}

class NudgeNoTargetElement extends DileNudgeMixin(LitElement) {
  get nudgeTarget() {
    return null;
  }
}

const define = (name, ctor) => {
  if (!customElements.get(name)) customElements.define(name, ctor);
};
define('nudge-test-element', NudgeTestElement);
define('nudge-inner-element', NudgeInnerElement);
define('nudge-no-target-element', NudgeNoTargetElement);

const mockAnimation = () => ({ cancel: vi.fn() });

const mockStyles = (values = {}) => vi.spyOn(window, 'getComputedStyle').mockReturnValue({
  opacity: values.opacity ?? '1',
  getPropertyValue: (property) => values[property] ?? '',
});

const mockReducedMotion = (matches) => vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches }));

async function createElement(tag = 'nudge-test-element') {
  const element = document.createElement(tag);
  document.body.appendChild(element);
  await element.updateComplete;
  return element;
}

describe('parseNudgeIntensity', () => {
  it('parses positive numbers and strings', () => {
    expect(parseNudgeIntensity('2')).toBe(2);
    expect(parseNudgeIntensity(' 0.5 ')).toBe(0.5);
    expect(parseNudgeIntensity(1.5)).toBe(1.5);
  });

  it('falls back to 1 for invalid or non-positive values', () => {
    expect(parseNudgeIntensity('')).toBe(1);
    expect(parseNudgeIntensity('strong')).toBe(1);
    expect(parseNudgeIntensity('0')).toBe(1);
    expect(parseNudgeIntensity(-2)).toBe(1);
    expect(parseNudgeIntensity(undefined)).toBe(1);
  });
});

describe('DileNudgeMixin', () => {
  let scrollSpy;
  let animateSpy;

  beforeEach(() => {
    scrollSpy = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
    animateSpy = vi.spyOn(HTMLElement.prototype, 'animate').mockImplementation(mockAnimation);
    mockReducedMotion(false);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shakes the host by default, adding to its transform, without scrolling', async () => {
    const element = await createElement();

    const animation = await element.nudge();

    expect(scrollSpy).not.toHaveBeenCalled();
    expect(animateSpy).toHaveBeenCalledTimes(1);
    expect(animateSpy.mock.contexts[0]).toBe(element);
    const [keyframes, options] = animateSpy.mock.calls[0];
    expect(keyframes[0]).toEqual({ transform: 'translateX(0px)' });
    expect(keyframes).toContainEqual({ transform: 'translateX(-8px)' });
    expect(keyframes.at(-1)).toEqual({ transform: 'translateX(0px)' });
    expect(options).toEqual({ duration: 600, easing: 'ease-in-out', composite: 'add' });
    expect(animation).toBe(animateSpy.mock.results[0].value);
  });

  it('offers every built-in animation, all starting and ending at rest', async () => {
    const element = await createElement();
    expect(nudgeAnimationNames).toEqual(['shake', 'bounce', 'pulse', 'wobble', 'swing', 'jello']);

    for (const name of nudgeAnimationNames) {
      animateSpy.mockClear();
      await element.nudge({ animation: name });
      const [keyframes] = animateSpy.mock.calls[0];
      expect(keyframes.length).toBeGreaterThan(2);
      expect(keyframes[0]).toEqual(keyframes.at(-1));
      expect(keyframes.every((frame) => typeof frame.transform === 'string')).toBe(true);
    }
  });

  it('reads animation, duration and intensity from the target styles', async () => {
    const element = await createElement();
    const stylesSpy = mockStyles({
      '--dile-nudge-animation': 'bounce',
      '--dile-nudge-duration': '1.5s',
      '--dile-nudge-intensity': '2',
    });

    await element.nudge();

    expect(stylesSpy).toHaveBeenCalledWith(element);
    const [keyframes, options] = animateSpy.mock.calls[0];
    expect(keyframes).toContainEqual({ transform: 'translateY(-28px)' });
    expect(options).toEqual(expect.objectContaining({ duration: 1500 }));
  });

  it('lets method options override the custom properties', async () => {
    const element = await createElement();
    mockStyles({
      '--dile-nudge-animation': 'bounce',
      '--dile-nudge-duration': '1500',
      '--dile-nudge-intensity': '2',
    });

    await element.nudge({ animation: 'pulse', duration: 300, intensity: 0.5 });

    const [keyframes, options] = animateSpy.mock.calls[0];
    expect(keyframes).toContainEqual({ transform: 'scale(1.04)' });
    expect(options).toEqual(expect.objectContaining({ duration: 300 }));
  });

  it('accepts custom keyframes', async () => {
    const element = await createElement();
    const custom = [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }];

    await element.nudge({ animation: custom });

    expect(animateSpy).toHaveBeenCalledWith(custom, expect.objectContaining({ duration: 600, composite: 'add' }));
  });

  it('warns and falls back to shake for an unknown animation', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await createElement();

    await element.nudge({ animation: 'spin' });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(animateSpy.mock.calls[0][0]).toContainEqual({ transform: 'translateX(-8px)' });
  });

  it('fades instead of moving with reduced motion', async () => {
    mockReducedMotion(true);
    const element = await createElement();
    mockStyles({ opacity: '0.5', '--dile-nudge-animation': 'bounce' });

    const animation = await element.nudge({ scroll: { behavior: 'smooth' } });

    expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'auto', block: 'center' });
    expect(animation).not.toBeNull();
    const [keyframes, options] = animateSpy.mock.calls[0];
    expect(keyframes).toEqual([{ opacity: 0.5 }, { opacity: 0.2 }, { opacity: 0.5 }]);
    expect(keyframes.some((frame) => 'transform' in frame)).toBe(false);
    expect(options).toEqual(expect.objectContaining({ duration: 600, composite: 'replace' }));
  });

  it('scrolls into view when asked', async () => {
    const element = await createElement();

    await element.nudge({ scroll: true });

    expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    expect(animateSpy).toHaveBeenCalledTimes(1);
  });

  it('waits for updateComplete before reading nudgeTarget', async () => {
    const element = await createElement('nudge-inner-element');

    element.showTarget = true;
    const animation = await element.nudge();

    expect(animation).not.toBeNull();
    expect(animateSpy.mock.contexts[0].classList.contains('late-target')).toBe(true);
  });

  it('resolves with null when there is no target', async () => {
    const element = await createElement('nudge-no-target-element');

    await expect(element.nudge()).resolves.toBeNull();
    expect(animateSpy).not.toHaveBeenCalled();
  });

  it('cancels the previous animation on repeated calls', async () => {
    const element = await createElement();

    const first = await element.nudge();
    const second = await element.nudge({ animation: 'wobble' });

    expect(first.cancel).toHaveBeenCalledTimes(1);
    expect(second.cancel).not.toHaveBeenCalled();
  });

  it('only animates once when called several times in a row without awaiting', async () => {
    const element = await createElement();

    const results = await Promise.all([element.nudge(), element.nudge(), element.nudge()]);

    expect(results.slice(0, 2)).toEqual([null, null]);
    expect(results[2]).not.toBeNull();
    expect(animateSpy).toHaveBeenCalledTimes(1);
  });

  it('cancels the running animation when disconnected', async () => {
    const element = await createElement();

    const animation = await element.nudge();
    element.remove();

    expect(animation.cancel).toHaveBeenCalled();
  });

  it('moves the element for real in the browser', async () => {
    vi.restoreAllMocks();
    mockReducedMotion(false);
    const element = await createElement();
    element.style.display = 'block';

    const animation = await element.nudge({ duration: 1000 });
    animation.pause();
    animation.currentTime = 250;

    expect(getComputedStyle(element).transform).not.toBe('none');
    animation.cancel();
    expect(getComputedStyle(element).transform).toBe('none');
  });
});
