import { parseDuration, prefersReducedMotion, scrollTargetIntoView } from '../../../lib/motion/motion.js';

const DEFAULT_ANIMATION = 'shake';
const DEFAULT_INTENSITY = 1;
const REDUCED_MOTION_DURATION = 600;

const round = (value) => Math.round(value * 1000) / 1000;

const frames = (values, toTransform) => values.map((value) => ({ transform: toTransform(value) }));

/**
 * Built-in nudge animations. Each one receives the intensity (1 by default) and returns
 * transform keyframes that start and end at rest, so they can be added on top of the
 * target's own transform.
 */
const NUDGE_ANIMATIONS = {
  shake: {
    duration: 600,
    easing: 'ease-in-out',
    keyframes: (k) => frames([0, -8, 8, -6, 6, -3, 3, 0], (x) => `translateX(${round(x * k)}px)`),
  },
  bounce: {
    duration: 800,
    easing: 'ease-out',
    keyframes: (k) => frames([0, -14, 0, -7, 0, -2, 0], (y) => `translateY(${round(y * k)}px)`),
  },
  pulse: {
    duration: 600,
    easing: 'ease-in-out',
    keyframes: (k) => frames([0, 0.08, 0, 0.04, 0], (s) => `scale(${round(1 + s * k)})`),
  },
  wobble: {
    duration: 900,
    easing: 'ease-in-out',
    keyframes: (k) => frames(
      [[0, 0], [-10, -4], [8, 3], [-6, -2], [4, 1], [0, 0]],
      ([x, deg]) => `translateX(${round(x * k)}px) rotate(${round(deg * k)}deg)`
    ),
  },
  swing: {
    duration: 900,
    easing: 'ease-in-out',
    // Rotates around the top edge without touching transform-origin, which can't be composited.
    keyframes: (k) => frames(
      [0, 10, -7, 4, -2, 0],
      (deg) => `translateY(-50%) rotate(${round(deg * k)}deg) translateY(50%)`
    ),
  },
  jello: {
    duration: 900,
    easing: 'ease-in-out',
    keyframes: (k) => frames(
      [0, -10, 6, -3, 1.5, 0],
      (deg) => `skew(${round(deg * k)}deg, ${round(deg * k)}deg)`
    ),
  },
};

/** Names of the built-in animations accepted by `nudge({ animation })`. */
export const nudgeAnimationNames = Object.freeze(Object.keys(NUDGE_ANIMATIONS));

/**
 * Parses a `--dile-nudge-intensity` value. Returns 1 for invalid or non-positive values.
 */
export function parseNudgeIntensity(value) {
  const amount = typeof value === 'number' ? value : parseFloat(String(value ?? '').trim());
  return Number.isFinite(amount) && amount > 0 ? amount : DEFAULT_INTENSITY;
}

/**
 * Mixin that adds `nudge()`: it plays a short movement on an element (shake, bounce, pulse,
 * wobble, swing or jello) to draw the user's attention to it, for example after a wrong
 * password or an action that can't be done. The movement is a `transform` animation added
 * on top of the target's own transform.
 * With `prefers-reduced-motion: reduce` there is no movement: the target fades briefly instead.
 *
 * @cssprop [--dile-nudge-animation=shake] - Animation used when `nudge()` gets no `animation` option: `shake`, `bounce`, `pulse`, `wobble`, `swing` or `jello`. Read from the nudge target.
 * @cssprop --dile-nudge-duration - Duration of the animation: `600`, `600ms` or `0.6s`. Each animation has its own default (600 to 900 ms). Read from the nudge target.
 * @cssprop [--dile-nudge-intensity=1] - Multiplies the distance, angle or scale of the movement: `0.5` is subtler, `2` stronger. Read from the nudge target.
 */
export const DileNudgeMixin = (superclass) => class extends superclass {
  constructor(...args) {
    super(...args);
    this._nudgeAnimation = null;
    this._nudgeRequest = 0;
  }

  /** Element to move; the host by default. Override it to target an inner element. */
  get nudgeTarget() {
    return this;
  }

  /**
   * Plays a movement animation on the target, optionally scrolling it into view first.
   * Options override the `--dile-nudge-*` custom properties.
   * @param {{
   *   animation?: 'shake' | 'bounce' | 'pulse' | 'wobble' | 'swing' | 'jello' | Keyframe[],
   *   duration?: number,
   *   intensity?: number,
   *   scroll?: boolean | ScrollIntoViewOptions,
   * }} [options]
   * @returns {Promise<Animation | null>}
   */
  async nudge({ animation, duration, intensity, scroll = false } = {}) {
    const request = ++this._nudgeRequest;
    this._cancelNudgeAnimation();

    if (this.updateComplete) {
      await this.updateComplete;
      if (request !== this._nudgeRequest) return null;
    }

    const target = this.nudgeTarget;
    if (!target) return null;

    const reduceMotion = prefersReducedMotion();

    if (scroll) {
      await scrollTargetIntoView(target, scroll, reduceMotion);
      if (request !== this._nudgeRequest) return null;
    }

    if (typeof target.animate !== 'function') return null;

    const styles = getComputedStyle(target);
    const name = animation ?? (styles.getPropertyValue('--dile-nudge-animation').trim() || DEFAULT_ANIMATION);
    const definition = this._resolveNudgeAnimation(name);
    const cssDuration = styles.getPropertyValue('--dile-nudge-duration');
    const totalDuration = duration > 0
      ? duration
      : parseDuration(cssDuration, reduceMotion ? REDUCED_MOTION_DURATION : definition.duration);

    let keyframes;
    let composite = 'add';
    if (reduceMotion) {
      // No movement: a short fade is still perceivable without triggering vestibular issues.
      const opacity = parseFloat(styles.opacity);
      const base = Number.isFinite(opacity) ? opacity : 1;
      keyframes = [{ opacity: base }, { opacity: round(base * 0.4) }, { opacity: base }];
      composite = 'replace';
    } else {
      const strength = parseNudgeIntensity(intensity ?? styles.getPropertyValue('--dile-nudge-intensity'));
      keyframes = Array.isArray(name) ? name : definition.keyframes(strength);
    }

    this._cancelNudgeAnimation();
    this._nudgeAnimation = target.animate(keyframes, {
      duration: totalDuration,
      easing: reduceMotion ? 'ease-in-out' : definition.easing,
      // Add the movement on top of any transform the target already has instead of replacing it.
      composite,
    });
    return this._nudgeAnimation;
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    // Invalidate pending nudge() calls and stop the running animation.
    this._nudgeRequest++;
    this._cancelNudgeAnimation();
  }

  _resolveNudgeAnimation(name) {
    if (Array.isArray(name)) return { duration: 600, easing: 'ease-in-out' };
    const definition = NUDGE_ANIMATIONS[name];
    if (definition) return definition;
    console.warn(`[DileNudgeMixin] Unknown animation "${name}", using "${DEFAULT_ANIMATION}". Available: ${nudgeAnimationNames.join(', ')}.`);
    return NUDGE_ANIMATIONS[DEFAULT_ANIMATION];
  }

  _cancelNudgeAnimation() {
    this._nudgeAnimation?.cancel();
    this._nudgeAnimation = null;
  }
};
