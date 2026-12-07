import { LitElement, html } from 'lit';
import '../../copy-text/copy-text.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Clickable text that, on the first click, fetches the text content of `url` (e.g. a Markdown file)
 * and copies it to the clipboard with `dile-copy-text`. The fetched content is kept, so later
 * clicks copy it without fetching again.
 *
 * @fires dile-text-copied - When the content is copied (dispatched by the inner `dile-copy-text`). `detail`: `{ text }`: the copied text. Bubbles and is composed.
 * @fires dile-copy-markdown-url-error - When the content can't be fetched (or `url` is not set). `detail`: `{ message }`: the error message. Bubbles and is composed.
 * @slot - Default slot: the clickable text.
 * @cssprop [--dile-copy-text-color=inherit] - Color of the clickable text.
 * @cssprop [--dile-copy-text-text-decoration=none] - Text decoration of the clickable text.
 * @cssprop [--dile-copy-text-hover-color=#0066cc] - Color of the clickable text on hover.
 * @cssprop [--dile-copy-text-hover-text-decoration=underline] - Text decoration of the clickable text on hover.
 * @cssprop [--dile-copy-text-focus-outline=2px solid #0066cc] - Focus outline of the clickable text.
 * @cssprop [--dile-copy-text-transition-duration=0.3s] - Duration of the color and decoration transition.
 */
export class DileCopyMarkdownUrl extends LitElement {
  static get properties() {
    return {
      /** URL of the text content to fetch and copy. */
      url: { type: String },
      /** Duration of the feedback message, in milliseconds. Attribute `copiedduration`. */
      copiedDuration: { type: Number },
      /** Text of the feedback message. Attribute `feedbacktext`. Default: "Copied!", translated to the language of the element (see `DILE_TEXTS`). */
      feedbackText: { type: String },
      /** Hides the icon of the feedback message. Attribute `hideicon`. */
      hideIcon: { type: Boolean },
      loading: { type: Boolean, state: true },
      error: { type: String, state: true },
      content: { type: String, state: true }
    };
  }

  constructor() {
    super();
    this.url = '';
    this.copiedDuration = 1000;
    this.hideIcon = false;
    this.loading = false;
    this.error = null;
    this.content = '';
  }

  render() {
    return html`
      <dile-copy-text
        id="copy-component"
        .content="${this.content}"
        .feedbackText="${(this.feedbackText ?? dileText(this, 'copy.copied'))}"
        .copiedDuration="${this.copiedDuration}"
        ?hideIcon="${this.hideIcon}"
      >
        <slot></slot>
      </dile-copy-text>
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    // Listen in capture phase to intercept click before dile-copy-text handles it
    this.addEventListener('click', (e) => this.handleClickCapture(e), true);
  }

  /** @private Fetches the content before the inner `dile-copy-text` handles the first click. */
  async handleClickCapture(e) {
    // If no content yet and URL is set, fetch before letting dile-copy-text handle the copy
    if (!this.content && this.url) {
      e.preventDefault();
      e.stopPropagation();
      
      await this.fetchContent();
      
      // Only trigger copy if fetch was successful
      if (this.content && !this.error) {
        const copyComponent = this.shadowRoot.querySelector('#copy-component');
        if (copyComponent) {
          await copyComponent.copy();
        }
      }
    }
  }

  /**
   * Fetches the text of `url` and stores it as the content to copy. Dispatches
   * `dile-copy-markdown-url-error` when it fails.
   */
  async fetchContent() {
    if (!this.url) {
      this.error = 'URL is not set';
      this.dispatchError(this.error);
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await fetch(this.url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      this.content = await response.text();
    } catch (err) {
      this.error = err.message || 'Error fetching content';
      this.dispatchError(this.error);
    } finally {
      this.loading = false;
    }
  }

  /** @private Dispatches `dile-copy-markdown-url-error` with the given message. */
  dispatchError(message) {
    this.dispatchEvent(
      new CustomEvent('dile-copy-markdown-url-error', {
        detail: { message },
        bubbles: true,
        composed: true
      })
    );
  }
}
