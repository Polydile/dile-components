import { LitElement, html, css } from 'lit';
import { resolveLanguageCode } from '../../../lib/language/language.js';

const LOADING_MESSAGES = {
  en: 'Loading…',
  es: 'Cargando…',
};

/**
 * Wrapper that swaps a skeleton for the real content. While `loading` is true it shows the
 * `skeleton` slot, hides the default slot, marks itself as busy (`aria-busy="true"`) and puts the
 * loading message in a visually hidden status region. When `loading` turns false it shows the content.
 *
 * It does not fetch data: the application decides when the content is ready by changing `loading`.
 *
 * @slot - The real content, shown when `loading` is false.
 * @slot skeleton - The placeholder shown while `loading` is true, usually built with `dile-skeleton` blocks. It is hidden from assistive technologies.
 * @csspart skeleton - Container of the `skeleton` slot.
 * @csspart content - Container of the default slot.
 * @cssprop --dile-skeleton-animation - Set it to `none` to make every skeleton inside static (the `static` attribute does it for you).
 */
export class DileSkeletonLoader extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      :host([static]) {
        --dile-skeleton-animation: none;
      }
      [hidden] {
        display: none !important;
      }
      .status {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `;
  }

  static get properties() {
    return {
      /** Shows the skeleton instead of the content and marks the region as busy. */
      loading: { type: Boolean, reflect: true },
      /** Message announced to assistive technologies while loading. Defaults to "Loading…" in the component language (English and Spanish). */
      label: { type: String },
      /** Language of the default message. When empty, it is resolved from the closest `lang` attribute, the default language of `@dile/ui` or the document. */
      language: { type: String },
      /** Disables the shine animation of every `dile-skeleton` inside. */
      static: { type: Boolean, reflect: true },
    };
  }

  constructor() {
    super();
    this.loading = false;
    this.label = '';
    this.language = '';
    this.static = false;
  }

  updated(changedProperties) {
    if (changedProperties.has('loading')) {
      if (this.loading) {
        this.setAttribute('aria-busy', 'true');
      } else {
        this.removeAttribute('aria-busy');
      }
    }
  }

  render() {
    return html`
      <span class="status" role="status">${this.loading ? this.loadingMessage : ''}</span>
      <div part="skeleton" aria-hidden="true" ?hidden=${!this.loading}><slot name="skeleton"></slot></div>
      <div part="content" ?hidden=${this.loading}><slot></slot></div>
    `;
  }

  /** Message announced while loading: `label`, or the default message in the component language. */
  get loadingMessage() {
    if (this.label) {
      return this.label;
    }
    const language = resolveLanguageCode(this, this.language);
    return LOADING_MESSAGES[language] || LOADING_MESSAGES.en;
  }
}
