import { LitElement } from "lit";

/**
 * Watches a media query and dispatches an event when its match state changes. It renders nothing.
 *
 * @fires dile-media-query-changed - When the match state of the query changes, and when `query` is set. `detail`: `{ value }`: `true` when the media query matches. Bubbles and is composed.
 */
export class DileMediaQuery extends LitElement {
  
  static get properties() {
    return {
      /**
       * Media query to watch (e.g. `"(min-width: 600px)"`).
       * It can be changed at run time.
       */
      query: { type: String },
      _match: { type: Boolean }
    };
  }

  constructor() {
    super();
    /** @private Bound resize handler. */
    this.boundResizeHandler = this._handleResize.bind(this);
  }

  updated(changedProperties) {
    if(changedProperties.has('query') && this.query) {
      this.createMatcher();
      this.reviewMediaQuery();
    }
    if(changedProperties.has('_match') && this._match !== undefined) {
      this.dispatchChange()
    }
  }

  /** @private Creates the `MediaQueryList` of the query. */
  createMatcher() {
    /** @private `MediaQueryList` of the query. */
    this.matcher = window.matchMedia(this.query);
  }

  /** @private Dispatches `dile-media-query-changed`. */
  dispatchChange() {
    this.dispatchEvent(new CustomEvent('dile-media-query-changed', {
      composed: true,
      bubbles: true,
      detail: {
        value: this._match,
      },
    }));
  }

  connectedCallback() {
    super.connectedCallback();
    // Check if Visual Viewport API is supported
    if (this.hasVisualViewport()) {
      window.visualViewport.addEventListener('resize', this.boundResizeHandler);
    } else {
      window.addEventListener('resize', this.boundResizeHandler);
    }
  }

  disconnectedCallback() {
    // Remove event listeners
    if (this.hasVisualViewport()) {
      window.visualViewport.removeEventListener('resize', this.boundResizeHandler);
    } else {
      window.removeEventListener('resize', this.boundResizeHandler);
    }
    super.disconnectedCallback();
  }

  /** @private Whether the Visual Viewport API is supported. */
  hasVisualViewport() {
    return typeof window.visualViewport !== 'undefined'
  }

  /** Checks the media query again and updates the match state (dispatching the event if it changed). */
  reviewMediaQuery() {
    if(this.matcher) {
      this._match = this.matcher.matches
    }
  }

  _handleResize() {
    this.reviewMediaQuery();
  }
}
