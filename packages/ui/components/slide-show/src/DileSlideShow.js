import { LitElement, html, css } from 'lit';
import { DileSlideDown } from '../../../mixins/slide-down/index.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Shows or hides its content with a slide down / slide up animation, using a "show more"
 * style control placed below the content.
 *
 * @slot - Content to show or hide.
 * @cssprop [--dile-slide-down-initial-height=0] - Height of the content while closed, before the first toggle. Use it together with `targetHeight` to show a preview.
 * @cssprop [--dile-slide-show-inside-padding=1px 0] - Padding around the content.
 * @cssprop [--dile-slide-show-nav-padding=0.5rem 0 0 0] - Padding of the control.
 * @cssprop [--dile-slide-show-align-control=left] - Text alignment of the control.
 * @cssprop [--dile-slide-show-font-size=1em] - Font size of the control.
 * @cssprop [--dile-slide-show-text-color=#39c] - Text color of the control.
 * @cssprop [--dile-slide-show-font-weight=bold] - Font weight of the control.
 * @cssprop [--dile-slide-show-text-decoration=none] - Text decoration of the control.
 * @cssprop [--dile-slide-show-icon-color=#39c] - Color of the triangle icon of the control.
 */
export class DileSlideShow extends DileSlideDown(LitElement) {
  static get properties() {
    return {
      _opened: { attribute: false },
      /** Height of the content while closed, with its unit (e.g. `"50px"`). With `"0px"` the content is fully hidden. Attribute: `targetheight`. */
      targetHeight: { type: String },
      /** Text of the control while closed. Attribute: `showlabel`. Default: "Open", translated to the language of the element (see `DILE_TEXTS`). */
      showLabel: { type: String },
      /** Text of the control while opened. Attribute: `hidelabel`. Default: "Close", translated to the language of the element (see `DILE_TEXTS`). */
      hideLabel: { type: String },
    }
  }

  constructor() {
    super();
    this.targetHeight = '0px';
    this._opened = false;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
      .closed {
        padding: 0px;
        margin-bottom: 0px;
      }
      #content {
        height: var(--dile-slide-down-initial-height, 0);
        overflow: hidden;
        transition: height 0.5s ease-in;
        -webkit-transition: height 0.5s ease-in;
      }
      .inside {
        padding: var(--dile-slide-show-inside-padding, 1px 0);
      }
      button {
        display: block;
        width: 100%;
        border: none;
        background: none;
        font: inherit;
        letter-spacing: inherit;
        text-transform: inherit;
        cursor: pointer;
        padding: var(--dile-slide-show-nav-padding, 0.5rem 0 0 0);
        text-align: var(--dile-slide-show-align-control, left);
        font-size: var(--dile-slide-show-font-size, 1em);
        color: var(--dile-slide-show-text-color, #39c);
        font-weight: var(--dile-slide-show-font-weight, bold);
        text-decoration: var(--dile-slide-show-text-decoration, none);
      }
      .showmoreopen span , .showmoreclose span{
        position: relative;
        padding: 10px;
        left: 15px;
      }
      .showmoreopen span::before, .showmoreclose span::before {
        content: '';
        border-style: solid;
        border-width: 8px 12px 8px 0;
        border-color: transparent var(--dile-slide-show-icon-color, #39c);
        position: absolute;
        left: -15px;
        top: 0.75em;
        transition: transform ease 0.5s;
        transition-delay: 0.5s;
      }
      .showmoreclose span::before {
        transform: rotate(-90deg);
      }

      .showmoreopen span::before {
        transform: rotate(90deg);
      }
    `;
  }

  render() {
    return html`
    <div id="content">
      <div class="inside">
        <slot></slot>
      </div>
    </div> 
    <button type="button" @click="${this.toggle}" class="${this._opened ? 'showmoreopen' : 'showmoreclose'}">
      <span>
        ${this._opened ? (this.hideLabel ?? dileText(this, 'slideShow.hide')) : (this.showLabel ?? dileText(this, 'slideShow.show'))}
      </span>
    </button>
    `;
  }

  firstUpdated() {
    this.content = this.shadowRoot.getElementById('content');
  }

  /** Opens the content when closed and closes it when opened. */
  toggle() {
    if (this._opened) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Opens (slides down) the content. */
  open() {
    if(! this._opened) {
      this.slideShow(this.content, this.targetHeight);
      this._opened = true;
    }
  }
  
  /** Closes (slides up) the content down to `targetHeight`. */
  close() {
    if(this._opened) {
      this.slideHide(this.content, this.targetHeight);
      this._opened = false;
    }
  }
}