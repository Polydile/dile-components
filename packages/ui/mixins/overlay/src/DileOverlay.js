import { placeOnAxis, VIEWPORT_MARGIN } from '../../../lib/position/placeOnAxis.js';
import { PositionTracker, measureSiblingFixedOrigin } from '../../../lib/position/PositionTracker.js';

// Distance between the trigger and an overlay below it, also when it flips.
const GAP = 10;

/**
 * Mixin to create overlay elements: it positions a layer next to a trigger and
 * opens or closes it with a CSS transition.
 *
 * The shadow DOM needs an element with `id="overlay"` (the layer, styled with
 * `display: none` and `position: absolute`) and one with `id="trigger"` (used for
 * positioning, it does not open the overlay by itself). Bind the private
 * `_overlayClass` state to the `class` of the overlay and style the `opened` class.
 * The overlay is positioned with `position: fixed`, kept inside the viewport (flipping to the
 * other side of the trigger when there is no room) and repositioned on scroll, resize and when
 * its size changes. An ancestor with a `transform` doesn't misplace it.
 *
 * @fires dile-overlay-opened - When the overlay opens. Not dispatched again while it is already opened or opening, so every `dile-overlay-opened` is followed by one `dile-overlay-closed`. Bubbles and is composed. No `detail`.
 * @fires overlay-opened - Deprecated: same as `dile-overlay-opened`, dispatched too during 4.x. Removed in the next major version.
 * @fires dile-overlay-closed - When the overlay closes, also when `close()` cancels an opening in progress. Bubbles and is composed. No `detail`.
 * @fires overlay-closed - Deprecated: same as `dile-overlay-closed`, dispatched too during 4.x. Removed in the next major version.
 */
export const DileOverlay = function(superClass) {
  return class extends superClass {
    
    static get properties() {
      return {
        _opening: {
          type: Boolean,
        },
        /**
         * Pixels to shift the vertical position of the overlay: positive values move it down
         * and negative values up, with every `verticalAlign`. Attribute `movetop`.
         */
        moveTop: {
          type: Number,
        },
        /**
         * Pixels to shift the horizontal position of the overlay. With `horizontalAlign`
         * `right`, positive values move it right (away from the trigger); with `left` and
         * `center`, positive values move it left. Ignored with `under_left` and `under_right`.
         * Attribute `moveleft`.
         */
        moveLeft: {
          type: Number,
        },
        /**
         * The css class to show or hide the overlay
         * @type {String}
         */
        _overlayClass: {
          state: true,
          type: String,
        },
        /**
         * Horizontal position of the overlay relative to the trigger: `under_left`,
         * `under_right`, `left`, `right` or `center`.
         * @type {String}
         */
        horizontalAlign: {
          type: String,
        },
        /**
         * Vertical position of the overlay relative to the trigger: `bottom`, `top` or
         * `center`. `bottom` and `top` flip to the other side when there is no room.
         * @type {String}
         */
        verticalAlign: {
          type: String,
        },
      };
    }

    constructor() {
      super();
      this._opening = false;
      this.moveTop = 0;
      this.moveLeft = 0;
      this._overlayClass = '';
      /**
       * Final position of the overlay, written by `updatePosition()` after flipping and clamping:
       * `placement` is the side of the trigger where it ended up (`bottom`, `top`, `left`, `right`,
       * or `''` when it overlaps the trigger); `top`, `left`, `width` and `height` are the overlay
       * box in viewport pixels; `triggerX` and `triggerY` are the centre of the trigger relative to
       * the top left corner of the overlay. Not reactive.
       * @protected
       */
      this._overlayPosition = null;
      /**
       * Offset, in viewport pixels, of the origin of the fixed elements of the overlay, written by
       * `updatePosition()`: `{ left, top }`. It is not `0` when an ancestor has a `transform`,
       * `filter` or `contain`. Subtract it from viewport coordinates to position other fixed
       * elements next to the overlay, like an arrow. Not reactive.
       * @protected
       */
      this._fixedOrigin = { left: 0, top: 0 };
      this.horizontalAlign = 'under_left';
      this.verticalAlign = 'bottom';
      /**
       * Timeout of the opening / closing delay.
       * @private
       */
      this.delayId = null;
      // Positions the overlay again on scroll, resize and when its size changes: content rendered
      // after open() (asynchronous templates, lazy content...) changes it once it was positioned.
      this._positionTracker = new PositionTracker(() => {
        if (this._opening || this._overlayClass === 'opened') this.updatePosition();
      });
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this._positionTracker.stop();
    }

    firstUpdated() {
      this.overlay = this.shadowRoot.getElementById('overlay');
      this.trigger = this.shadowRoot.getElementById('trigger');
    }

    /**
     * Opens the overlay when it is closed and closes it when it is opened or opening.
     * Can be used directly as the click handler of the trigger.
     * @param {Event} [e] - Optional event that triggered the toggle (not used).
     */
    toggle(e) {
      //e.stopPropagation();
      if(this._overlayClass) {
        this.close()
      } else {
        this.open();
      }
    }
    /**
     * Cancels the pending opening / closing timeout.
     * @private
     */
    cancelDelay() {
      if(this.delayId) {
        clearTimeout(this.delayId);
      }
      this.delayId = null;
    }
    /**
     * Closes the overlay and dispatches `dile-overlay-closed`.
     *
     * An explicit `close()` while the overlay is still opening (the 50ms delay of `open()`)
     * cancels the opening, so the overlay ends up closed.
     */
    close() {
      if(this._opening) {
        this.cancelDelay();
        this._opening = false;
        this._overlayClass = '';
        this._positionTracker.stop();
        this.overlay.style.display = 'none';
        this._dispatchClosed();
      } else if(this._overlayClass=='opened') {
        this._overlayClass = '';
        this._positionTracker.stop();
        this.cancelDelay();
        this.delayId = setTimeout(() => {
          this.overlay.style.display = 'none'
        }, 500);
        this._dispatchClosed();
      }
    }
    /**
     * Close requested by a document click (`DileCloseDocumentClick`). It is ignored while
     * the overlay is opening, because the same click that opens the overlay bubbles up
     * to the document.
     */
    closeFromDocumentClick() {
      if(!this._opening) {
        this.close();
      }
    }
    _dispatchClosed() {
      for (const name of ['dile-overlay-closed', 'overlay-closed']) {
        // 'overlay-closed' is the deprecated name, dispatched too during 4.x.
        this.dispatchEvent(new CustomEvent(name, {
          bubbles: true,
          composed: true,
        }));
      }
    }
    /**
     * Positions and opens the overlay. The `opened` class is applied after 50ms, so the
     * CSS transition runs. When the component also uses `DileCloseDocumentClick` and has
     * no truthy `allowMultiple`, the other overlays are closed with `closeOthers()`.
     *
     * `dile-overlay-opened` is only dispatched when the overlay was closed, so every
     * `dile-overlay-opened` is paired with one `dile-overlay-closed`.
     */
    open() {
      if(!this._opening && this._overlayClass != 'opened') {
        for (const name of ['dile-overlay-opened', 'overlay-opened']) {
          // 'overlay-opened' is the deprecated name, dispatched too during 4.x.
          this.dispatchEvent(new CustomEvent(name, {
            bubbles: true,
            composed: true,
          }));
        }
      }
      if(!this._opening) {
        this._opening = true;
        this.updatePosition();
        this._positionTracker.start(this.overlay);
        // Close the other overlays, even if they are still opening, unless this one
        // allows several overlays opened at once (allowMultiple).
        if(this.closeOthers && !this.allowMultiple) {
          this.closeOthers();
        }
        this.overlay.style.display = 'block';
        this.cancelDelay();
        this.delayId = setTimeout(() => {
          this._overlayClass = 'opened'
          this._opening = false;
          this.overlay.style.display = 'block';
        }, 50);
      }
    }

    /**
     * Computes the position of the overlay from the trigger, `verticalAlign`,
     * `horizontalAlign`, `moveTop` and `moveLeft`, keeping it inside the viewport.
     * Called on open, scroll, resize and when the overlay size changes; call it
     * after changing the layout around the trigger.
     */
    updatePosition() {
      let moveTop = parseInt(this.moveTop);
      let moveLeft = parseInt(this.moveLeft);
      const gap = this._triggerGap();

      let triggerRect = this.trigger.getBoundingClientRect();

      // Switch to fixed positioning so overflow:hidden ancestors don't clip the overlay
      this.overlay.style.position = 'fixed';
      let lastDisplay = this.overlay.style.display;
      this.overlay.style.top = '-10000px';
      this.overlay.style.left = '-10000px';
      this.overlay.style.display = 'block';

      let overlayWidth = parseInt(this.overlay.offsetWidth);
      let overlayHeight = parseInt(this.overlay.offsetHeight);

      switch(this.verticalAlign) {
        case 'top':
          this.setOverlayStyleTop(triggerRect.top - overlayHeight - gap + moveTop, triggerRect, overlayHeight, 'top', moveTop);
          break;
        case 'center':
          this.setOverlayStyleTop(triggerRect.top - ((overlayHeight - (triggerRect.height / 2)) / 2) + moveTop, triggerRect, overlayHeight, 'center', moveTop);
          break;
        default:
          this.setOverlayStyleTop(triggerRect.bottom + GAP + moveTop, triggerRect, overlayHeight, 'bottom', moveTop);
      }

      switch(this.horizontalAlign) {
        case 'under_left':
          this.setOverlayStyleLeft(triggerRect.left);
          break;
        case 'under_right':
          this.setOverlayStyleLeft(triggerRect.right - overlayWidth);
          break;
        // Without room, they flip to the other side, with moveLeft away from the trigger too.
        case 'left':
          this.setOverlayStyleLeft(triggerRect.left - overlayWidth - gap - moveLeft, [triggerRect.right + gap + moveLeft]);
          break;
        case 'right':
          this.setOverlayStyleLeft(triggerRect.right + gap + moveLeft, [triggerRect.left - overlayWidth - gap - moveLeft]);
          break;
        default:
          this.setOverlayStyleLeft(triggerRect.left - ((overlayWidth - triggerRect.width) / 2) - moveLeft);
      }

      this._setPlacement(triggerRect, overlayWidth, overlayHeight);
      // The position is in viewport pixels, but the origin of a fixed element is the ancestor
      // with a transform, if any.
      this._fixedOrigin = measureSiblingFixedOrigin(this.overlay);
      if (this._fixedOrigin.left || this._fixedOrigin.top) {
        this.overlay.style.top = `${this._overlayPosition.top - this._fixedOrigin.top}px`;
        this.overlay.style.left = `${this._overlayPosition.left - this._fixedOrigin.left}px`;
      }
      this.overlay.style.display = lastDisplay;
    }

    /**
     * Extra distance between the trigger and the overlay, in pixels, for `verticalAlign="top"`
     * and `horizontalAlign` `left` / `right`, where the overlay touches the trigger by default.
     * `0` in the mixin: a component that draws something in that space (like the arrow of
     * `dile-menu-overlay`) returns the room it needs.
     * @protected
     */
    _triggerGap() {
      return 0;
    }

    /**
     * Records the side of the trigger where the overlay ended up and the trigger centre
     * relative to the overlay, from the final position (after flipping and clamping).
     * @private
     */
    _setPlacement(triggerRect, overlayWidth, overlayHeight) {
      const top = parseFloat(this.overlay.style.top);
      const left = parseFloat(this.overlay.style.left);
      // Half a pixel of tolerance for fractional trigger coordinates.
      const tolerance = 0.5;
      let placement = '';
      if (top >= triggerRect.bottom - tolerance) {
        placement = 'bottom';
      } else if (top + overlayHeight <= triggerRect.top + tolerance) {
        placement = 'top';
      } else if (left >= triggerRect.right - tolerance) {
        placement = 'right';
      } else if (left + overlayWidth <= triggerRect.left + tolerance) {
        placement = 'left';
      }
      this._overlayPosition = {
        placement,
        top,
        left,
        width: overlayWidth,
        height: overlayHeight,
        triggerX: triggerRect.left + triggerRect.width / 2 - left,
        triggerY: triggerRect.top + triggerRect.height / 2 - top,
      };
    }

    /**
     * Sets the `top` of the overlay, flipping it to the other side of the
     * trigger and clamping it when it does not fit in the viewport.
     * @protected
     */
    setOverlayStyleTop(topValue, triggerRect, overlayHeight, direction, moveTop = 0) {
      const candidates = [topValue];
      if (direction === 'bottom') {
        // Keep the same moveTop-driven distance to the trigger when flipping above it as when
        // sitting below it (topValue above already folds moveTop into the unflipped position),
        // otherwise a tightened gap below reverts to the default 10px once it flips to above.
        candidates.push(triggerRect.top - overlayHeight - GAP - moveTop);
      } else if (direction === 'top') {
        candidates.push(triggerRect.bottom + GAP);
      }
      const { position } = placeOnAxis({
        candidates,
        size: overlayHeight,
        viewport: document.documentElement.clientHeight,
        margin: VIEWPORT_MARGIN,
      });
      this.overlay.style.top = position + 'px';
    }

    /**
     * Sets the `left` of the overlay: `posLeft`, or the first of `alternatives` (other sides of
     * the trigger) when `posLeft` does not fit in the viewport, clamped inside the page width.
     * @protected
     */
    setOverlayStyleLeft(posLeft, alternatives = []) {
      const { position } = placeOnAxis({
        candidates: [posLeft, ...alternatives],
        size: this.overlay.offsetWidth,
        viewport: document.documentElement.clientWidth,
        margin: VIEWPORT_MARGIN,
      });
      this.overlay.style.left = position + 'px';
    }
  }

}

