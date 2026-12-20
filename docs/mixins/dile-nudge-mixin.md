---
title: Nudge
tags: effects
element: DileNudgeMixin
package: '@dile/ui'
status: experimental
summary: Moves an element briefly with a shake, bounce, pulse, wobble, swing or jello animation to draw attention to it, respecting reduced motion.
---

# DileNudgeMixin

Use this mixin when a component has to react with a small movement: a password field that shakes after a wrong attempt, a button that bounces to invite a click, or a card that pulses when new content arrives.

The movement is a `transform` animation added on top of the target's own transform, so rotations or translations the element already has are preserved. It respects the browser's reduced-motion preference. For a glow instead of a movement, see [DileHighlightMixin](/mixins/dile-highlight-mixin/); both mixins can be applied to the same component.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import and extend your custom element with the mixin:

```javascript
import { LitElement, html } from 'lit';
import { DileNudgeMixin } from '@dile/ui/mixins/nudge/index.js';

class MyButton extends DileNudgeMixin(LitElement) {
  render() {
    return html`
      <button type="button" @click=${() => this.nudge({ animation: 'bounce' })}>
        Nudge me
      </button>
    `;
  }
}
```

If you want to move a nested element instead of the host, override the `nudgeTarget` getter:

```javascript
get nudgeTarget() {
  return this.shadowRoot.querySelector('input');
}
```

`nudge()` waits for the component's `updateComplete` before reading `nudgeTarget`, so you can call it right after changing a property that renders the target.

> **Note:** CSS transforms don't apply to inline elements. Give the target `display: block`, `inline-block`, `flex`... Custom elements are `display: inline` unless you style `:host`.

## Animations

Name | Movement | Default duration
-----|----------|-----------------
`shake` | Horizontal shake, the classic "wrong value" feedback. | 600ms
`bounce` | Jumps up a couple of times. | 800ms
`pulse` | Grows and shrinks slightly. | 600ms
`wobble` | Moves sideways while tilting. | 900ms
`swing` | Swings like a sign hanging from its top edge. | 900ms
`jello` | Skews back and forth like jelly. | 900ms

The list is also exported as `nudgeAnimationNames`:

```javascript
import { nudgeAnimationNames } from '@dile/ui/mixins/nudge/index.js';
// ['shake', 'bounce', 'pulse', 'wobble', 'swing', 'jello']
```

## Methods

- **nudge({ animation, duration, intensity, scroll = false } = {})**: Plays the movement on the target. Returns a `Promise<Animation | null>` that resolves with the created `Animation`, or `null` if there is no target or the browser doesn't support `animate()`. Await `animation.finished` to know when it ends. Each option overrides its CSS custom property:
  - `animation`: one of the names above, or your own array of keyframes (e.g. `[{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }]`). Unknown names log a warning and use `shake`.
  - `duration`: milliseconds.
  - `intensity`: multiplies the distance, angle or scale of the built-in animations. `0.5` is subtler, `2` stronger.
  - `scroll`: `false` (default) does not scroll. `true` scrolls the target into view first (`{ behavior: 'smooth', block: 'center' }`), and an object is merged with those defaults. The movement starts once a smooth scroll ends.

Calling `nudge()` again restarts the animation instead of stacking it, and the animation is cancelled when the component is removed from the page.

```javascript
const animation = await this.nudge({ animation: 'wobble', intensity: 1.5 });
await animation?.finished;
```

## Reduced motion

When the user has `prefers-reduced-motion: reduce` enabled there is no movement: the target fades briefly to 40% of its opacity and back (600ms unless `duration` or `--dile-nudge-duration` say otherwise), so the cue is still perceivable. Scrolling is instant too.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-nudge-animation | Animation used when `nudge()` gets no `animation` option. | shake
--dile-nudge-duration | Duration of the animation. Accepts `600`, `600ms` or `0.6s`. Invalid or non-positive values fall back to the default. | Depends on the animation
--dile-nudge-intensity | Multiplier for the strength of the movement. | 1

These properties are read from the moving element, which inherits them from the component, so you can set them on the host or directly on the target.

## DileNudgeMixin demos

### Animations

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';
  import { DileNudgeMixin, nudgeAnimationNames } from '@dile/ui/mixins/nudge/index.js';

  class NudgeDemoCard extends DileNudgeMixin(LitElement) {
    static styles = css`
      :host {
        display: block;
        max-width: 320px;
        margin-top: 1rem;
        padding: 1rem 1.25rem;
        border: 1px solid #d0d7de;
        border-radius: 12px;
        background: var(--dile-surface-color, white);
      }
    `;

    render() {
      return html`<strong>I'm a card</strong><p>Pick an animation to move me.</p>`;
    }
  }
  customElements.define('dile-nudge-demo-card', NudgeDemoCard);

  class NudgeDemoAnimations extends LitElement {
    static styles = css`
      .actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
    `;

    nudgeCard(animation) {
      this.shadowRoot.querySelector('dile-nudge-demo-card').nudge({ animation });
    }

    render() {
      return html`
        <div class="actions">
          ${nudgeAnimationNames.map((name) => html`
            <button type="button" @click=${() => this.nudgeCard(name)}>${name}</button>
          `)}
        </div>
        <dile-nudge-demo-card></dile-nudge-demo-card>
      `;
    }
  }
  customElements.define('dile-nudge-demo-animations', NudgeDemoAnimations);
</script>
<dile-nudge-demo-animations></dile-nudge-demo-animations>
```

### Shake a field after a wrong value

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';
  import { DileNudgeMixin } from '@dile/ui/mixins/nudge/index.js';

  class NudgeDemoLogin extends DileNudgeMixin(LitElement) {
    static properties = {
      error: { type: Boolean },
    };

    static styles = css`
      input {
        display: block;
        margin-bottom: 0.75rem;
        padding: 0.5rem;
      }

      .error {
        color: var(--dile-alert-error-color, #c62828);
      }
    `;

    get nudgeTarget() {
      return this.shadowRoot.querySelector('input');
    }

    login(e) {
      e.preventDefault();
      this.error = this.nudgeTarget.value !== 'secret';
      if (this.error) this.nudge();
    }

    render() {
      return html`
        <form @submit=${this.login}>
          <input type="password" placeholder="Try anything but 'secret'">
          <button>Log in</button>
          <span class="error">${this.error ? 'Wrong password' : ''}</span>
        </form>
      `;
    }
  }
  customElements.define('dile-nudge-demo-login', NudgeDemoLogin);
</script>
<dile-nudge-demo-login></dile-nudge-demo-login>
```

### Styled with custom properties

```html:preview
<style>
  .strong-swing {
    --dile-nudge-animation: swing;
    --dile-nudge-intensity: 2;
    --dile-nudge-duration: 1.2s;
    transform: rotate(-2deg);
  }
</style>
<dile-nudge-demo-card class="strong-swing"></dile-nudge-demo-card>
<button type="button" onclick="this.previousElementSibling.nudge()">Swing (keeps its rotation)</button>
```
