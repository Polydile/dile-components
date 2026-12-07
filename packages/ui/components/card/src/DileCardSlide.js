import { html, css } from 'lit';
import { DileCard } from './DileCard.js';
import { DileSlideDown } from '../../../mixins/slide-down/index.js';
import '@dile/iconlib/material-icons/arrow-drop-down.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/dile-iconlib.js';

/**
 * Collapsible `dile-card`: the title is a button that expands or collapses the main content and
 * the footer with a slide animation. It also opens itself when a form reveals an errored field
 * inside it (`dile-reveal` event). It keeps the card styles, shadow and `grey` attributes, but it
 * has no `title` slot and no top icon: the `heading` property is required to show the toggle.
 *
 * @slot - Default slot: the main content of the card.
 * @slot footer - Footer of the card. Collapses with the main content.
 * @cssprop --dile-card-slide-decorative-icon-color - Color of the decorative icon. Defaults to `--dile-primary-dark-color`, then `#303030`.
 * @cssprop [--dile-card-slide-decorative-icon-size=24px] - Size of the decorative icon.
 * @cssprop --dile-card-slide-icon-color - Color of the toggle (chevron) icon. Defaults to `--dile-primary-color`, then `#303030`.
 * @cssprop [--dile-card-slide-icon-size=32px] - Size of the toggle (chevron) icon.
 * @cssprop --dile-card-slide-title-padding-bottom - Padding under the title. Defaults to `--dile-card-padding-y`, then `1rem`.
 * @cssprop --dile-card-slide-main-padding-top - Top padding of the main content. Defaults to `--dile-card-padding-y`, then `1rem`.
 * @cssprop --dile-primary-color - Theme color used as the toggle icon color fallback.
 * @cssprop --dile-primary-dark-color - Theme color used as the decorative icon color fallback.
 * @omitinherited slot title
 */
export class DileCardSlide extends DileSlideDown(DileCard) {
  static get properties() {
    return {
      /** Whether the card is expanded. */
      opened: { type: Boolean },
      /**
       * Toggle indicator icon: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. It rotates when the card opens. Default: `"material.arrow-drop-down"`.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /**
       * Optional decorative icon on the left of the title, in the dile-iconlib `"family.name"` format
       * (e.g. `"lucide.star"`). It does not rotate. Attribute `decorativeicon`.
       */
      decorativeIcon: { type: String },
    }
  }

      static get styles() {
    return [
      ...super.styles,
      css`
        .card-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: var(--dile-card-slide-title-padding-bottom, var(--dile-card-padding-y, 1rem));
        }
        .card-title button {
          all: unset;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          text-align: left;
        }
        .card-title button:focus-visible {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
        .content {
          height: 0;
          overflow: hidden;
          transition: height 0.5s ease-in;
          -webkit-transition: height 0.5s ease-in;
        }
        .decorative-icon {
          flex-shrink: 0;
          margin-right: 0.5rem;
          --dile-icon-size: var(--dile-card-slide-decorative-icon-size, 24px);
          --dile-icon-color: var(--dile-card-slide-decorative-icon-color, var(--dile-primary-dark-color, #303030));
        }
        .card-title-text {
          flex-grow: 1;
        }
        dile-icon {
          flex-shrink: 0;
          transform: rotate(-90deg);
          transition: transform 0.5s ease;
          --dile-icon-color: var(--dile-card-slide-icon-color, var(--dile-primary-color, #303030));
          --dile-icon-size: var(--dile-card-slide-icon-size, 32px);
        }
        .opened dile-icon {
          transform: rotate(0deg);
        }
        main {
          padding-top: var(--dile-card-slide-main-padding-top, var(--dile-card-padding-y, 1rem));
        }
      `
    ];
  }

  constructor() {
    super();
    this.opened = false;
    /** @type {string|import('lit').TemplateResult} */
    this.icon = 'material.arrow-drop-down';
    // unique id for aria-controls
    this._contentId = `dile-card-content-${Math.random().toString(36).slice(2,9)}`;
    this.addEventListener('dile-reveal', (e) => this._onReveal(e));
  }

  /** `dile-reveal` from a field inside: opens the card, so the field can be seen and focused */
  _onReveal(e) {
    if (!this.opened) {
      this.open();
      e.detail?.waitFor?.push(this.updateComplete);
    }
  }

  firstUpdated() {
    // content element by generated id
    this.content = this.shadowRoot.getElementById(this._contentId);
    // ensure initial aria-hidden state
    if (this.content) {
      this.content.setAttribute('aria-hidden', String(!this.opened));
    }
  }

  updated(changedProperties) {
    if (changedProperties.has('opened') && this.opened != undefined) {
      if (this.opened) {
        this.slideShow(this.content);
        if (this.content) this.content.setAttribute('aria-hidden', 'false');
      } else {
        this.slideHide(this.content);
        if (this.content) this.content.setAttribute('aria-hidden', 'true');
      }
    }
  }

  get titleTemplate() {
    // Render a heading wrapper with a button inside so keyboard and semantics are correct.
    return this.heading
      ? html`
        <div class="card-title" role="heading" aria-level="${this.headingLevel}">
          <button @click="${this.toggle}" class="${this.opened ? 'opened' : ''}" aria-expanded="${this.opened ? 'true' : 'false'}" aria-controls="${this._contentId}">
            ${this.decorativeIcon ? html`<dile-iconlib class="decorative-icon" icon=${this.decorativeIcon} aria-hidden="true"></dile-iconlib>` : ''}
            <span class="card-title-text">${this.heading}</span>
            <dile-icon .icon=${this.icon}></dile-icon>
          </button>
        </div>`
      : ''
  }

  render() {
    return html`
      ${this.titleTemplate}
      <div id="${this._contentId}" class="content">
        <main>
          <slot></slot>
        </main>
        ${this.footerTemplate}
      </div>
    `;
  }

  /** Switches the card between expanded and collapsed. */
  toggle() {
    if (this.opened) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Expands the card. */
  open() {
    if (!this.opened) {
      this.slideShow(this.content);
      this.opened = true;
    }
  }

  /** Collapses the card. */
  close() {
    if (this.opened) {
      this.slideHide(this.content);
      this.opened = false;
    }
  }
}
