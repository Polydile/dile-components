import { LitElement, html, css } from 'lit';
import { DileAppNavigate } from '../lib/DileAppNavigate.js';

const isPlainClick = (e) => !e || (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey);

/**
 * Link that navigates through the `@dile/lib` routing system instead of the browser: on click it
 * prevents the native navigation and calls `goToUrl()`, handled by the `DileAppRouter` root component.
 * Clicks with a modifier key (Ctrl, Cmd, Shift, Alt) keep the native behaviour, like opening the link in a new tab.
 * Register the tag yourself: `customElements.define('dile-router-link', DileRouterLink)`.
 *
 * @fires dile-router-link-clicked - When the user clicks the link (without a modifier key), before navigating. `detail`: `{ href, pageTitle, name }`: the target URL, the document title to set and the link name. Bubbles and is composed.
 * @slot - Content of the link.
 * @cssprop [--dile-router-link-color=inherit] - Text color of the link.
 * @cssprop [--dile-router-link-text-decoration=none] - Text decoration of the link.
 */
export class DileRouterLink extends DileAppNavigate(LitElement) {
  static styles = [
    css`
      :host {
        display: inline-block;
        cursor: pointer;
      }
      a {
        color: var(--dile-router-link-color, inherit);
        text-decoration: var(--dile-router-link-text-decoration, none);
      }
    `
  ];

  static get properties() {
    return {
      /** Target URL or path. */
      href: { type: String },
      /** Document title to set after navigating, forwarded to `goToUrl()`. It is not named `title` so the browser doesn't show it as a tooltip. */
      pageTitle: { type: String },
      /** Identifier of the link, sent in the `dile-router-link-clicked` detail. */
      name: { type: String },
    };
  }

  constructor() {
    super();
    this.addEventListener('click', (e) => this.handleClick(e));
  }

  render() {
    return html`
      <a href="${this.href}" @click=${this.handleLink}>
        <slot></slot>
      </a>
    `;
  }

  /**
   * Prevents the native navigation of the inner link, unless the click has a modifier key.
   * @private
   */
  handleLink(e) {
    if (isPlainClick(e)) {
      e.preventDefault();
    }
  }

  /**
   * Dispatches `dile-router-link-clicked` and navigates to `href`. Called on click: a click with a
   * modifier key is left to the browser.
   * @param {MouseEvent} [e] - The click event.
   */
  handleClick(e) {
    if (!isPlainClick(e)) {
      return;
    }
    this.dispatchEvent(new CustomEvent('dile-router-link-clicked', {
      composed: true,
      bubbles: true,
      detail: {
        href: this.href,
        pageTitle: this.pageTitle,
        name: this.name,
      },
    }));
    
    this.goToUrl(this.href, this.pageTitle);
  }
}
