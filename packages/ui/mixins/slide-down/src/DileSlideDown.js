/**
 * Mixin that adds `slideShow()` and `slideHide()` to animate the height of an
 * element (slide down / slide up).
 *
 * The animated element needs `overflow: hidden` and a CSS `transition` on `height`
 * (0.5s or less: a 650ms safety timer ends the animation if `transitionend` never fires).
 * A call in the direction already animating is ignored; a call in the opposite
 * direction is queued and applied when the current animation ends.
 */
export const DileSlideDown = (SuperClass) => {
  return class extends SuperClass {
    constructor(...args) {
      super(...args);
      this._slideAnimating = false;
      this._currentSlideAction = null;
      this._pendingSlideAction = null;
      this._slideTransitionListener = null;
      this._slideFallbackTimer = null;
    }

    _getElementHeight(elem, targetHeight = "0px") {
      let height = 300;
      elem.style.opacity = 0;
      elem.style.height = "auto";
      if (elem.offsetHeight) {
        height = elem.offsetHeight;
      }
      elem.style.height = targetHeight;
      elem.style.opacity = 1;
      return height;
    }

    _clearSlideWait(elem) {
      if (this._slideTransitionListener) {
        elem.removeEventListener('transitionend', this._slideTransitionListener);
        this._slideTransitionListener = null;
      }
      if (this._slideFallbackTimer) {
        clearTimeout(this._slideFallbackTimer);
        this._slideFallbackTimer = null;
      }
    }

    _waitForSlideEnd(elem, fallbackDelay, onEnd) {
      this._clearSlideWait(elem);
      const finish = () => {
        this._clearSlideWait(elem);
        onEnd();
      };
      this._slideTransitionListener = (e) => {
        if (e.target === elem && e.propertyName === 'height') {
          finish();
        }
      };
      elem.addEventListener('transitionend', this._slideTransitionListener);
      // Safety net in case the height never actually transitions (e.g. no visual change).
      this._slideFallbackTimer = setTimeout(finish, fallbackDelay);
    }

    _onSlideAnimationEnd() {
      this._slideAnimating = false;
      this._currentSlideAction = null;
      if (this._pendingSlideAction) {
        const { action, elem, targetHeight } = this._pendingSlideAction;
        this._pendingSlideAction = null;
        if (action === 'show') {
          this.slideShow(elem, targetHeight);
        } else {
          this.slideHide(elem, targetHeight);
        }
      }
    }

    /**
     * Slides the element down until its natural height, then leaves it with
     * `height: auto` and `overflow: visible`.
     * @param {HTMLElement} elem - The element to show.
     * @param {string} [targetHeight="0px"] - Height the element has while collapsed, with its unit.
     */
    slideShow(elem, targetHeight = "0px") {
      if (!elem) return;
      if (this._slideAnimating) {
        if (this._currentSlideAction !== 'show') {
          this._pendingSlideAction = { action: 'show', elem, targetHeight };
        }
        return;
      }
      this._slideAnimating = true;
      this._currentSlideAction = 'show';
      let height = this._getElementHeight(elem, targetHeight);
      setTimeout(() => {
        elem.style.height = height + "px";
      }, 50);
      this._waitForSlideEnd(elem, 650, () => {
        elem.style.height = "auto";
        elem.style.overflow = "visible";
        this._onSlideAnimationEnd();
      });
    }

    /**
     * Slides the element up until `targetHeight`, with `overflow: hidden`.
     * @param {HTMLElement} elem - The element to hide.
     * @param {string} [targetHeight="0px"] - Height left visible when collapsed, with its unit (e.g. `"40px"`).
     */
    slideHide(elem, targetHeight = "0px") {
      if (!elem) return;
      if (this._slideAnimating) {
        if (this._currentSlideAction !== 'hide') {
          this._pendingSlideAction = { action: 'hide', elem, targetHeight };
        }
        return;
      }
      this._slideAnimating = true;
      this._currentSlideAction = 'hide';
      let height = elem.offsetHeight;
      elem.style.overflow = "hidden";
      if (height) {
        elem.style.height = height + "px";
      }
      setTimeout(() => {
        elem.style.height = targetHeight;
      }, 50);
      this._waitForSlideEnd(elem, 650, () => {
        this._onSlideAnimationEnd();
      });
    }
  };
};
