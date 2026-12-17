import { LitElement, html, css } from 'lit';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/material-icons/arrow-drop-down.js';
import '../../icon/icon.js';
import { DileSlideDown } from '@dile/ui/mixins/slide-down/index.js';

/**
 * Expandable section with a header button, with an optional icon before its text, and a sliding content panel. Use it alone or inside a
 * `dile-accordion`, which keeps only one item opened. It also opens itself when a form reveals an
 * errored field inside it (`dile-reveal` event).
 *
 * Add the `dile-cloak` attribute (with a `[dile-cloak] { display: none }` style) to hide the
 * content until the component is defined; the component removes it.
 *
 * @fires dile-accordion-item-opened - When the item is opened with `toggle()` (or the header button). `detail`: `{ item }`: the item element. Bubbles and is composed; `dile-accordion` uses it to close the other items.
 * @fires accordion-item-opened - Deprecated: same as `dile-accordion-item-opened`, dispatched too during 4.x. Removed in the next major version.
 * @slot accordion-item-content - The expandable content.
 * @cssprop [--dile-accordion-item-max-width=100%] - Max width of the component, its button and its content.
 * @cssprop [--dile-accordion-item-margin-bottom=1rem] - Bottom margin of the component.
 * @cssprop [--dile-accordion-item-border-radius=none] - Border radius of the component. The button and the content fall back to it (then `.5rem`).
 * @cssprop --dile-accordion-item-color - General text color. Defaults to `--dile-on-background-color`, then `white`. Button text, button icon and content fall back to it.
 * @cssprop --dile-accordion-item-background - General background. Defaults to `--dile-background-color`, then `transparent`. Button and content fall back to it.
 * @cssprop [--dile-accordion-item-inner-separation=.5rem] - Separation between the button and the opened content.
 * @cssprop [--dile-accordion-item-button-padding=.7rem] - Padding of the header button.
 * @cssprop [--dile-accordion-item-button-border=none] - Border of the header button.
 * @cssprop --dile-accordion-item-button-border-radius - Border radius of the header button. Defaults to `--dile-accordion-item-border-radius`, then `.5rem`.
 * @cssprop [--dile-accordion-item-button-box-shadow=none] - Box shadow of the header button.
 * @cssprop [--dile-accordion-item-button-font-size=1.1rem] - Font size of the header button.
 * @cssprop --dile-accordion-item-button-background - Background of the header button. Defaults to `--dile-accordion-item-background`, then `--dile-primary-color`, then `black`.
 * @cssprop --dile-accordion-item-button-color - Text color of the header button. Defaults to `--dile-accordion-item-color`, then `--dile-on-primary-color`, then `white`.
 * @cssprop --dile-accordion-item-button-icon-color - Color of the arrow icon in both states. Defaults to `--dile-accordion-item-button-color`.
 * @cssprop --dile-accordion-item-button-icon-closed-color - Color of the arrow icon when closed. Defaults to `--dile-accordion-item-button-icon-color`.
 * @cssprop --dile-accordion-item-button-icon-opened-color - Color of the arrow icon when opened. Defaults to `--dile-accordion-item-button-icon-color`.
 * @cssprop [--dile-accordion-item-icon-size=1.25em] - Size of the `icon` before the heading, relative to the font size of the button by default.
 * @cssprop [--dile-accordion-item-icon-gap=.6em] - Space between the `icon` and the heading.
 * @cssprop --dile-accordion-item-icon-color - Color of the `icon` before the heading. Defaults to `--dile-accordion-item-button-color`.
 * @cssprop --dile-accordion-item-opened-icon-color - Color of the `icon` before the heading when opened. Defaults to `--dile-accordion-item-icon-color`.
 * @cssprop [--dile-accordion-item-button-focus-outline=#4A90E2] - Color of the focus outline of the header button.
 * @cssprop [--dile-accordion-item-content-padding=.7rem] - Padding of the expandable content.
 * @cssprop [--dile-accordion-item-content-border=none] - Border of the expandable content.
 * @cssprop --dile-accordion-item-content-border-radius - Border radius of the expandable content. Defaults to `--dile-accordion-item-border-radius`, then `.5rem`.
 * @cssprop [--dile-accordion-item-content-box-shadow=none] - Box shadow of the expandable content.
 * @cssprop --dile-accordion-item-content-background - Background of the expandable content. Defaults to `--dile-accordion-item-background`, then `--dile-background-color`, then `transparent`.
 * @cssprop [--dile-accordion-item-content-font-size=1rem] - Font size of the expandable content.
 * @cssprop --dile-accordion-item-content-color - Text color of the expandable content. Defaults to `--dile-accordion-item-color`, then `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-primary-color - Theme color used as the button background fallback.
 * @cssprop --dile-on-primary-color - Theme color used as the button text fallback.
 * @cssprop --dile-background-color - Theme color used as the background fallback.
 * @cssprop --dile-on-background-color - Theme color used as the text fallback.
 */
export class DileAccordionItem extends DileSlideDown(LitElement) {

  static styles = [
    css`
      :host {
        /** Display */
        display: flex;
        flex-direction: column;
        justify-content: end;
        align-items: start;

        /** Container */
        width: 100%;
        max-width: var(--dile-accordion-item-max-width, 100%);
        border-radius: var(--dile-accordion-item-border-radius, none);
        margin-bottom: var(--dile-accordion-item-margin-bottom, 1rem);

        /** Others */
        color: var(--dile-accordion-item-color, var(--dile-on-background-color, white));
        background: var(--dile-accordion-item-background, var(--dile-background-color, transparent));
      }

      button{
        /** Container */
        width: 100%;
        max-width: var(--dile-accordion-item-max-width, 100%);
        height: 100%;
        padding: var(--dile-accordion-item-button-padding, .7rem);
        border: var(--dile-accordion-item-button-border, none);
        border-radius: var(--dile-accordion-item-button-border-radius, var(--dile-accordion-item-border-radius, .5rem));
        box-shadow: var(--dile-accordion-item-button-box-shadow, none);
        margin-bottom: 0;
        transition: margin-bottom .2s .3s ease-in-out;

        /** Others */
        font-family: inherit;
        font-size: var(--dile-accordion-item-button-font-size, 1.1rem);
        background: var(--dile-accordion-item-button-background, var(--dile-accordion-item-background, var(--dile-primary-color, black)));
        color: var(--dile-accordion-item-button-color, var(--dile-accordion-item-color, var(--dile-on-primary-color, white)));
        cursor: pointer;
        text-align: left;
      }

      /* Visible focus indicator for keyboard users (WCAG 2.2) */
      button:focus-visible {
        outline: 3px solid var(--dile-accordion-item-button-focus-outline, #4A90E2);
        outline-offset: 2px;
      }

      button.opened{
        margin-bottom: var(--dile-accordion-item-inner-separation, .5rem);
        transition: margin-bottom .3s ease-in-out;
      }

      .buttonContent{
        /** Display */
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        overflow: hidden;
      }

      .heading{
        display: flex;
        align-items: center;
        gap: var(--dile-accordion-item-icon-gap, .6em);
        min-width: 0;
      }

      .heading dile-icon{
        flex: none;
        --dile-icon-size: var(--dile-accordion-item-icon-size, 1.25em);
        --dile-icon-color: var(--dile-accordion-item-icon-color, var(--dile-accordion-item-button-color, var(--dile-accordion-item-color, var(--dile-on-primary-color, white))));
      }

      button.opened .heading dile-icon{
        --dile-icon-color: var(--dile-accordion-item-opened-icon-color, var(--dile-accordion-item-icon-color, var(--dile-accordion-item-button-color, var(--dile-accordion-item-color, var(--dile-on-primary-color, white)))));
      }

      span.icon dile-iconlib{
        --dile-icon-size: 24px;
        --dile-icon-color: var(--dile-accordion-item-button-icon-closed-color, var(--dile-accordion-item-button-icon-color, var(--dile-accordion-item-button-color, var(--dile-accordion-item-color, var(--dile-on-primary-color, white)))));
        scale: 1.8;
      }

      span.icon{
        transition: transform .3s ease-in-out;
      }

      span.icon.opened{
        transform-origin: center;
        transform: rotate(180deg);
      }

      span.icon.opened dile-iconlib{
        --dile-icon-color: var(--dile-accordion-item-button-icon-opened-color, var(--dile-accordion-item-button-icon-color, var(--dile-accordion-item-button-color, var(--dile-accordion-item-color, var(--dile-on-primary-color, white)))));
      }

      .contentContainer{
        /** Container */
        width: 100%;
        max-width: var(--dile-accordion-item-max-width, 100%);
        height: 0;
        overflow: hidden;

        /** Others */
        border: var(--dile-accordion-item-content-border, none);
        border-radius: var(--dile-accordion-item-content-border-radius, var(--dile-accordion-item-border-radius, .5rem));
        box-shadow: var(--dile-accordion-item-content-box-shadow, none);
        background: var(--dile-accordion-item-content-background, var(--dile-accordion-item-background, var(--dile-background-color, transparent)));
        color: var(--dile-accordion-item-content-color, var(--dile-accordion-item-color, var(--dile-on-background-color, #303030)));
        transition: height .3s ease-in-out;
      }

      .content{
        font-size: var(--dile-accordion-item-content-font-size, 1rem);
        padding: var(--dile-accordion-item-content-padding, .7rem);
      }

      /* Screen reader only content (WCAG 2.2) */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
      }

    `
  ];

  static properties = {
    /** Text shown in the header button (it was `title` up to version 3). */
    heading: { type: String, reflect: true },
    /**
     * Icon shown before the heading: a dile-iconlib `"family.name"` string (e.g. `"lucide.truck"`; import
     * its module) or a Lit template set as a property. It is decorative: the heading names the button.
     * @type {string|import('lit').TemplateResult}
     */
    icon: { type: String },
    /** Whether the content is expanded. Changing it opens or closes the item with an animation. */
    opened: { type: Boolean, reflect: true },
  };

  constructor(){
    super();
    this.opened = false;
    this.heading = '';
    /** @private The element of the expandable content. */
    this.expandableContent = null;
    /** @private Unique id used for the ARIA relationships of the button and the content. */
    this.itemId = `accordion-item-${Math.random().toString(36).substr(2, 9)}`;

    if(this.hasAttribute('dile-cloak')) this.removeAttribute('dile-cloak');
    this.addEventListener('dile-reveal', (e) => this._onReveal(e));
  };

  /**
   * `dile-reveal` from a field inside: opens the item. Inside a dile-accordion only one item is
   * opened by a batch of reveals (the one of the first errored field).
   */
  _onReveal(e) {
    if (this.opened) {
      return;
    }
    const accordion = this.parentElement?.closest('dile-accordion');
    if (accordion && typeof accordion.claimReveal === 'function' && !accordion.claimReveal(this)) {
      return;
    }
    this.toggle();
    e.detail?.waitFor?.push(this.updateComplete);
  }

  firstUpdated(){
    const contentId = `${this.itemId}-content`;
    this.expandableContent = this.shadowRoot.getElementById(contentId);
  }

  updated(changed){
    if(changed.has('opened')){
      this.opened ? this.open() : this.close();
    }
  };

  render() {
    const contentId = `${this.itemId}-content`;
    const buttonId = `${this.itemId}-button`;
    return html`
      <button 
        id="${buttonId}"
        @click=${this.toggle} 
        class="${this.opened ? 'opened' : ''}"
        aria-expanded="${this.opened}"
        aria-controls="${contentId}"
      >
        <div class="buttonContent">
          ${this.headingTemplate}
          <span class="icon ${this.opened ? 'opened' : ''}" aria-hidden="true"><dile-iconlib icon="material.arrow-drop-down"></dile-iconlib></span>
        </div>
      </button>

      <div class="contentContainer" id="${contentId}" role="region" aria-labelledby="${buttonId}">
        <div  class="content">
          <slot name="accordion-item-content"></slot>
        </div>
      </div>
    `;
  }

  /** @private Template of the icon, if any, and the heading. */
  get headingTemplate() {
    if (!this.icon) {
      return html`<span>${this.heading}</span>`;
    }
    return html`<span class="heading"><dile-icon .icon="${this.icon}" aria-hidden="true"></dile-icon><span>${this.heading}</span></span>`;
  }

  /**
   * Switches the item between opened and closed. When it opens, dispatches
   * `dile-accordion-item-opened` and announces the change to screen readers.
   */
  toggle(){
    this.opened = !this.opened;

    if (this.opened) {
      for (const name of ['dile-accordion-item-opened', 'accordion-item-opened']) {
        // 'accordion-item-opened' is the deprecated name, dispatched too during 4.x.
        this.dispatchEvent(
          new CustomEvent(name, {
            detail: {
              item: this
            },
            bubbles: true,
            composed: true
          })
        );
      }
      // Announce state change to screen readers
      this.announceOpenState();
    }
  }

  /** @private Announces the expanded state through a temporary live region. */
  announceOpenState() {
    // Create a live region announcement for screen reader users
    const announcement = `${this.heading} section expanded`;
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.textContent = announcement;
    this.appendChild(liveRegion);
    setTimeout(() => liveRegion.remove(), 1000);
  }

  /** Expands the content with a slide animation. Does not change `opened`; set `opened` to open the item and keep the state in sync. */
  open() {
    this.slideShow(this.expandableContent);
  }

  /** Collapses the content with a slide animation. Does not change `opened`; set `opened` to close the item and keep the state in sync. */
  close() {
    this.slideHide(this.expandableContent);
  }

}
