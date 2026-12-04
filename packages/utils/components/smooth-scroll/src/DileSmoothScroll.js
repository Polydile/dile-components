import { LitElement } from "lit";
import { DileSmoothScroll as SmoothScrollMixin } from "../../../mixins/smooth-scroll/index.js";
import { DileSmoothScrollElement } from "../../../mixins/smooth-scroll/index.js";

/**
 * Element that exposes smooth scrolling methods for the document and for scrollable elements
 * (from the `DileSmoothScroll` and `DileSmoothScrollElement` mixins). It renders nothing.
 */
export class DileSmoothScroll extends SmoothScrollMixin (
  DileSmoothScrollElement(LitElement)
) {
  static get properties() {
    return {
      /** Id of an element the page scrolls to when the component is initialized. */
      scrollToElementOnInit: { type: String },
    };
  }

  firstUpdated() {
    if (this.scrollToElementOnInit) {
      const el = document.getElementById(this.scrollToElementOnInit);
      if (el) {
        setTimeout(() => this.smoothScrollElementIntoView(el), 500);
      }
    }
  }
}
