import { LitElement, html, css } from 'lit';
import { contentCopyIcon } from '@dile/icons';
import '../../floating-feedback/floating-feedback.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Clickable text that copies `content` to the clipboard (click, Enter or Space) and shows a floating
 * "Copied!" feedback. It uses the Clipboard API, with an `execCommand('copy')` fallback.
 *
 * @fires dile-text-copied - When the text is copied. `detail`: `{ text }`: the copied text. Bubbles and is composed.
 * @slot - Default slot: the clickable text.
 * @cssprop [--dile-copy-text-color=inherit] - Color of the clickable text.
 * @cssprop [--dile-copy-text-text-decoration=none] - Text decoration of the clickable text.
 * @cssprop [--dile-copy-text-hover-color=#0066cc] - Color of the clickable text on hover.
 * @cssprop [--dile-copy-text-hover-text-decoration=underline] - Text decoration of the clickable text on hover.
 * @cssprop [--dile-copy-text-focus-outline=2px solid #0066cc] - Focus outline of the clickable text.
 * @cssprop [--dile-copy-text-transition-duration=0.3s] - Duration of the color and decoration transition.
 */
export class DileCopyText extends LitElement {
  static styles = [
    css`
      :host {
        display: inline-block;
      }

      a {
        cursor: pointer;
        text-decoration: var(--dile-copy-text-text-decoration, none);
        color: var(--dile-copy-text-color, inherit);
        transition: all var(--dile-copy-text-transition-duration, 0.3s) ease;
      }

      a:hover {
        color: var(--dile-copy-text-hover-color, #0066cc);
        text-decoration: var(--dile-copy-text-hover-text-decoration, underline);
      }

      a:focus {
        outline: var(--dile-copy-text-focus-outline, 2px solid #0066cc);
        outline-offset: 2px;
      }
    `
  ];

  static get properties() {
    return {
      /** Text copied to the clipboard. */
      content: { type: String },
      /** Duration of the feedback message, in milliseconds. Attribute `copiedduration`. */
      copiedDuration: { type: Number },
      /** Text of the feedback message. Attribute `feedbacktext`. Default: "Copied!", translated to the language of the element (see `DILE_TEXTS`). */
      feedbackText: { type: String },
      /** Hides the icon of the feedback message. Attribute `hideicon`. */
      hideIcon: { type: Boolean }
    };
  }

  constructor() {
    super();
    this.content = '';
    this.copiedDuration = 1000; // 2 seconds by default
    this.hideIcon = false;
  }

  render() {
    return html`
      <dile-floating-feedback
        id="copy-feedback"
        feedback="${(this.feedbackText ?? dileText(this, 'copy.copied'))}"
        duration="${this.copiedDuration}"
        ?hideIcon=${this.hideIcon}
        .icon=${contentCopyIcon}
      >
        <a
          href="#"
          role="button"
          tabindex="0"
          @click="${this.handleCopy}"
          @keydown="${this.handleKeydown}"
        >
          <slot></slot>
        </a>
      </dile-floating-feedback>
    `;
  }

  /** @private Copies the content when the text is clicked. */
  handleCopy(e) {
    e.preventDefault();
    this.copyToClipboard();
  }

  /** @private Copies the content with Enter or Space. */
  handleKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.copyToClipboard();
    }
  }

  /**
   * Copies `content` to the clipboard, dispatches `dile-text-copied` and shows the feedback.
   * Errors are logged to the console.
   */
  async copyToClipboard() {
    try {
      // Try to use Clipboard API first (modern browsers)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(this.content);
      } else {
        // Fallback for older browsers
        this.copyWithExecCommand();
      }

      // Dispatch custom event
      this.dispatchEvent(
        new CustomEvent('dile-text-copied', {
          detail: { text: this.content },
          bubbles: true,
          composed: true
        })
      );

      // Show visual feedback
      this.showCopiedFeedback();
    } catch (error) {
      console.error('Failed to copy text:', error);
      // Try fallback if Clipboard API fails
      try {
        this.copyWithExecCommand();
        this.dispatchEvent(
          new CustomEvent('dile-text-copied', {
            detail: { text: this.content },
            bubbles: true,
            composed: true
          })
        );
        this.showCopiedFeedback();
      } catch (fallbackError) {
        console.error('Fallback copy method also failed:', fallbackError);
      }
    }
  }

  /** @private Fallback copy with a temporary textarea and `document.execCommand('copy')`. Throws if it fails. */
  copyWithExecCommand() {
    const textArea = document.createElement('textarea');
    textArea.value = this.content;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (!successful) {
      throw new Error('execCommand copy failed');
    }
  }

  /** Shows the floating feedback message. */
  showCopiedFeedback() {
    const feedback = this.shadowRoot.querySelector('#copy-feedback');
    if (feedback) {
      feedback.show();
    }
  }

  /** Copies `content` to the clipboard, like a user click. */
  async copy() {
    await this.copyToClipboard();
  }
}
