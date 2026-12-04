import { LitElement, html, css } from 'lit';
import { DileAppNavigate } from '../lib/DileAppNavigate.js';

/**
 * Link that navigates through the `@dile/lib` routing system instead of the browser: on click it
 * prevents the native navigation and calls `goToUrl()`, handled by the `DileAppRouter` root component.
 * Register the tag yourself: `customElements.define('dile-router-link', DileRouterLink)`.
 *
 * @fires dile-router-link-clicked - When the user clicks the link, before navigating. `detail`: `{ href, title, name }`: the target URL, the navigation title and the link name. Bubbles and is composed.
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
      /** Navigation title, forwarded to `goToUrl()` (used to set the document title). */
      title: { type: String },
      /** Identifier of the link, sent in the `dile-router-link-clicked` detail. */
      name: { type: String },
    };
  }

  constructor() {
    super();
    this.addEventListener('click', (e) => this.handleClick());
  }

  render() {
    return html`
      <a href="${this.href}" @click=${this.handleLink}>
        <slot></slot>
      </a>
    `;
  }

  /**
   * Prevents the native navigation of the inner link.
   * @private
   */
  handleLink(e) {
    e.preventDefault();
  }

  /** Dispatches `dile-router-link-clicked` and navigates to `href`. Called on click. */
  handleClick() {
    this.dispatchEvent(new CustomEvent('dile-router-link-clicked', {
      composed: true,
      bubbles: true,
      detail: {
        href: this.href,
        title: this.title,
        name: this.name,
      },
    }));
    
    this.goToUrl(this.href, this.title);
  }
}
