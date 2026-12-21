import { css } from 'lit';
import { DileMenuOverlay } from '../../menu-overlay/src/DileMenuOverlay.js';

/**
 * A preset of `dile-menu-overlay` for rich content: text, forms, actions...
 *
 * It only changes defaults: a wider panel with padding and a maximum height with scroll,
 * `triggerAria` and `arrow` enabled, and the `interactive` flag. All the behaviour (positioning, opened,
 * events, Escape, click outside, exclusivity, focus...) is `dile-menu-overlay`'s: if the popover
 * needs something new, add it to `dile-menu-overlay` as an option.
 *
 * @cssprop --dile-popover-width - Width of the panel. Defaults to `--dile-menu-overlay-width`, then `340px`.
 * @cssprop --dile-popover-max-width - Maximum width of the panel. Defaults to `--dile-menu-overlay-max-width`, then `calc(100vw - 25px)`.
 * @cssprop [--dile-popover-max-height=calc(100vh - 20px)] - Maximum height of the panel; the content scrolls beyond it. Defaults to `--dile-menu-overlay-max-height`, then `calc(100vh - 20px)`.
 * @cssprop --dile-popover-padding - Padding of the panel. Defaults to `--dile-menu-overlay-padding`, then `1rem`.
 * @cssprop --dile-popover-background-color - Background color of the panel. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-popover-color - Text color of the panel. Defaults to `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop --dile-popover-border-radius - Border radius of the panel. Defaults to `--dile-menu-overlay-border-radius`, then `8px`.
 * @cssprop --dile-popover-box-shadow - Box shadow of the panel. Defaults to `--dile-menu-overlay-box-shadow`, then `0 4px 20px rgba(0, 0, 0, 0.25)`.
 * @cssprop --dile-popover-z-index - `z-index` of the panel. Defaults to `--dile-menu-overlay-z-index`, then `999`.
 * @cssprop --dile-menu-overlay-arrow-color - Color of the arrow. Defaults to `--dile-popover-background-color`, then `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop [--dile-menu-overlay-arrow-size=8px] - Height of the arrow (its base is twice as wide).
 * @cssprop --dile-menu-overlay-arrow-filter - CSS `filter` of the arrow. Defaults to a thin `drop-shadow()`; `none` removes it.
 * @cssprop [--dile-menu-overlay-width=340px] - Fallback of `--dile-popover-width`.
 * @cssprop [--dile-menu-overlay-max-width=calc(100vw - 25px)] - Fallback of `--dile-popover-max-width`.
 * @cssprop [--dile-menu-overlay-padding=1rem] - Fallback of `--dile-popover-padding`.
 * @cssprop [--dile-menu-overlay-border-radius=8px] - Fallback of `--dile-popover-border-radius`.
 * @cssprop [--dile-menu-overlay-box-shadow=0 4px 20px rgba(0, 0, 0, 0.25)] - Fallback of `--dile-popover-box-shadow`.
 */
export class DilePopover extends DileMenuOverlay {
  static get styles() {
    return [
      super.styles,
      css`
        #overlay {
          color: var(--dile-popover-color, var(--dile-menu-overlay-color, #303030));
          background-color: var(--dile-popover-background-color, var(--dile-menu-overlay-background-color, #fff));
          border-radius: var(--dile-popover-border-radius, var(--dile-menu-overlay-border-radius, 8px));
          width: var(--dile-popover-width, var(--dile-menu-overlay-width, 340px));
          max-width: var(--dile-popover-max-width, var(--dile-menu-overlay-max-width, calc(100vw - 25px)));
          max-height: var(--dile-popover-max-height, var(--dile-menu-overlay-max-height, calc(100vh - 20px)));
          overflow: auto;
          box-shadow: var(--dile-popover-box-shadow, var(--dile-menu-overlay-box-shadow, 0 4px 20px rgba(0, 0, 0, 0.25)));
          padding: var(--dile-popover-padding, var(--dile-menu-overlay-padding, 1rem));
          z-index: var(--dile-popover-z-index, var(--dile-menu-overlay-z-index, 999));
        }
        #arrow {
          z-index: var(--dile-popover-z-index, var(--dile-menu-overlay-z-index, 999));
        }
        #arrow span {
          background-color: var(--dile-menu-overlay-arrow-color, var(--dile-popover-background-color, var(--dile-menu-overlay-background-color, #fff)));
        }
      `,
    ];
  }

  static get properties() {
    return {
      /**
       * Content with controls: sets panelRole="dialog" and focusOnOpen="first",
       * unless they have other values.
       */
      interactive: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.interactive = false;
    this.triggerAria = true;
    this.arrow = true;
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('interactive')) {
      if (this.interactive) {
        if (!this.panelRole) this.panelRole = 'dialog';
        if (!this.focusOnOpen || this.focusOnOpen === 'none') this.focusOnOpen = 'first';
      } else if (changedProperties.get('interactive') === true) {
        // Only undo what the flag set, not values given by the app.
        if (this.panelRole === 'dialog') this.panelRole = '';
        if (this.focusOnOpen === 'first') this.focusOnOpen = 'none';
      }
    }
  }
}
