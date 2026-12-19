import { LitElement, html, css } from 'lit';
import { DileSlideDown } from '../../../mixins/slide-down/index.js';
import '@dile/iconlib/material-icons/arrow-drop-down.js';
import '@dile/ui/components/icon/icon.js';

/**
 * Collapsible menu: a clickable label with an icon that opens and closes its content with
 * a slide animation. The content is `inert` while closed.
 *
 * When a field inside dispatches `dile-reveal` (e.g. a `DileForm` focusing an invalid field),
 * the menu opens so the field can be seen.
 *
 * @slot - Content of the menu, shown when it is opened.
 * @cssprop [--dile-slide-menu-font-size=1em] - Font size of the label.
 * @cssprop --dile-slide-menu-color - Color of the label. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-slide-menu-font-weight=bold] - Font weight of the label.
 * @cssprop [--dile-slide-menu-text-decoration=none] - Text decoration of the label.
 * @cssprop [--dile-slide-menu-control-margin=0 0 0.25rem 0] - Margin of the label control.
 * @cssprop [--dile-slide-menu-icon-margin=0 0.25rem 0 0] - Margin of the icon.
 * @cssprop --dile-slide-menu-icon-color - Color of the icon. Defaults to `--dile-primary-color`, then `#303030`.
 * @cssprop [--dile-slide-menu-closed-transform=rotate(-90deg)] - Transform of the icon when closed.
 * @cssprop [--dile-slide-menu-opened-transform=rotate(0deg)] - Transform of the icon when opened.
 * @cssprop --dile-primary-color - Theme color: icon color fallback and focus outline color.
 * @cssprop --dile-on-background-color - Theme text color, fallback of `--dile-slide-menu-color`.
 */
export class DileSlideMenu extends DileSlideDown(LitElement) {
  static get properties() {
    return {
      /** Whether the menu is opened. Set it to open or close the menu with the animation. */
      opened: { type: Boolean },
      /** Text of the control that toggles the menu. Also its accessible name. */
      label: { type: String },
      /** Optional text that replaces `label` while the menu is opened, like "Hide menu". Without it, `label` is always shown. */
      openedLabel: { type: String, attribute: 'opened-label' },
      /**
       * Icon of the control: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Rotated with the closed / opened transforms. Default: `"material.arrow-drop-down"`.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
    }
  }

  constructor() {
    super();
    this.opened = false;
    this.label = "Menu";
    /** @type {string|import('lit').TemplateResult} */
    this.icon = 'material.arrow-drop-down';
    this.addEventListener('dile-reveal', (e) => this._onReveal(e));
  }

  static get styles() {
    return css`
      * {
        box-sizing: border-box;
      } 
      :host {
        display: block;
      }

      #content {
        height: 0;
        overflow: hidden;
        transition: height 0.5s ease-in;
        -webkit-transition: height 0.5s ease-in;
        padding: 1px 0;
      }
      .container {
        padding: 1px 0;
      }
      nav {
        display: flex;
        align-items: center;
        cursor: pointer;
        font-size: var(--dile-slide-menu-font-size, 1em);
        color: var(--dile-slide-menu-color, var(--dile-on-background-color, #303030));
        font-weight: var(--dile-slide-menu-font-weight, bold);
        text-decoration: var(--dile-slide-menu-text-decoration, none);
        --dile-icon-color: var(--dile-primary-color, #303030);
        margin: var(--dile-slide-menu-control-margin, 0 0 0.25rem 0);
        border-radius: 4px;
        padding: 4px;
        outline: none;
      }

      nav:focus-visible {
        outline: 2px solid var(--dile-primary-color, #303030);
        outline-offset: 2px;
        background-color: rgba(var(--dile-primary-color, 48, 48, 48), 0.05);
      }

      nav dile-icon {
        margin: var(--dile-slide-menu-icon-margin, 0 0.25rem 0 0);
      }
      
      dile-icon {
        transform: var(--dile-slide-menu-closed-transform, rotate(-90deg));
        --dile-icon-color: var(--dile-slide-menu-icon-color, var(--dile-primary-color, #303030));
        transition: transform 0.5s ease;
      }

      nav.opened dile-icon {
        transform: var(--dile-slide-menu-opened-transform, rotate(0deg));
      }

      @media (prefers-reduced-motion: reduce) {
        #content {
          transition: none;
          -webkit-transition: none;
        }
        dile-icon {
          transition: none;
        }
      }
    `;
  }

  firstUpdated() {
    this.content = this.shadowRoot.getElementById('content');
  }

  updated(changedProperties) {
    if(changedProperties.has('opened') && this.opened != undefined) {
      if(this.opened) {
        this.slideShow(this.content);
      } else {
        this.slideHide(this.content);
      }
    }
  }

  get _currentLabel() {
    return this.opened && this.openedLabel ? this.openedLabel : this.label;
  }

  render() {
    return html`
    <nav 
      @click="${this.toggle}"
      @keydown="${this.handleKeydown}"
      tabindex="0"
      role="button"
      aria-expanded="${this.opened}"
      aria-controls="slide-menu-content"
      aria-label="${this._currentLabel}"
      class="${this.opened ? 'opened' : ''}"
    >
      <dile-icon .icon=${this.icon} aria-hidden="true"></dile-icon>
      <span aria-hidden="true">
        ${this._currentLabel}
      </span>
    </nav>
    <div id="content" id="slide-menu-content" aria-hidden="${!this.opened}" ?inert="${!this.opened}">
      <div class="container">
        <slot></slot>
      </div>
    </div> 
    `;
  }

  /**
   * `dile-reveal` from a field inside: opens the menu, so the field can be seen and focused.
   * The promise in waitFor resolves when the content is no longer inert.
   */
  _onReveal(e) {
    if (!this.opened) {
      this.open();
      e.detail?.waitFor?.push(this.updateComplete);
    }
  }

  /** @private Toggles the menu with Enter or Space. */
  handleKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle();
    }
  }
  
  /** Opens the menu when closed and closes it when opened. */
  toggle() {
    if (this.opened) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Opens the menu. */
  open() {
    if(! this.opened) {
      this.slideShow(this.content);
      this.opened = true;
    }
  }
  
  /** Closes the menu. */
  close() {
    if(this.opened) {
      this.slideHide(this.content);
      this.opened = false;
    }
  }
}