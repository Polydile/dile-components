import { LitElement, html, css } from 'lit';
import '@dile/iconlib/dile-iconlib.js';

/**
 * Card container with an optional icon, title and footer around its main content.
 *
 * The shadow is set with the `shadow-none`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` and
 * `shadow-2xl` attributes (the default is a light shadow), and the `grey` attribute applies a grey theme.
 *
 * @attr grey - Applies the grey theme (`--dile-card-grey-background-color` and `--dile-card-grey-text-color`).
 * @attr shadow-none - Removes the shadow.
 * @attr shadow-sm - Small shadow.
 * @attr shadow-md - Medium shadow.
 * @attr shadow-lg - Large shadow.
 * @attr shadow-xl - Extra large shadow.
 * @attr shadow-2xl - Extra extra large shadow.
 * @slot - Default slot: the main content of the card.
 * @slot title - Custom title (e.g. your own heading element). Replaces the `heading` property.
 * @slot footer - Footer of the card, shown under a separator. Not rendered when empty.
 * @cssprop [--dile-card-padding-y=1rem] - Vertical padding of the icon, title, main content and footer.
 * @cssprop [--dile-card-padding-x=1rem] - Horizontal padding of the icon, title, main content and footer.
 * @cssprop [--dile-card-border=1px solid #ccc] - Border of the card.
 * @cssprop [--dile-card-border-radius=0.5rem] - Border radius of the card.
 * @cssprop [--dile-card-background-color=#fff] - Background color.
 * @cssprop [--dile-card-text-color=#303030] - Text color.
 * @cssprop [--dile-card-text-align=left] - Text alignment.
 * @cssprop [--dile-card-font-weight=normal] - Font weight.
 * @cssprop --dile-card-box-shadow - Box shadow. Defaults to the shadow of the shadow attributes.
 * @cssprop [--dile-card-title-font-size=1.5rem] - Font size of the title.
 * @cssprop [--dile-card-title-font-weight=300] - Font weight of the title.
 * @cssprop --dile-card-title-color - Color of the title. Defaults to `--dile-card-text-color`, then `#303030`.
 * @cssprop [--dile-card-title-margin-bottom=0] - Additional bottom margin of the title.
 * @cssprop [--dile-card-title-padding-top-with-icon=0.75rem] - Top padding of the title when there is an icon.
 * @cssprop --dile-card-icon-color - Color of the icon. Defaults to `--dile-on-background-color`, then `#888` (`--dile-card-grey-text-color`, then `#303030`, with `grey`).
 * @cssprop [--dile-card-footer-border-separator=1px solid #ccc] - Border between the main content and the footer.
 * @cssprop [--dile-card-footer-background-color=transparent] - Background color of the footer.
 * @cssprop [--dile-card-footer-padding-top=0.75rem] - Top padding of the footer.
 * @cssprop [--dile-card-grey-background-color=#f4f4f4] - Background color with the `grey` attribute.
 * @cssprop [--dile-card-grey-text-color=#303030] - Text color with the `grey` attribute.
 * @cssprop --dile-on-background-color - Theme color used as the icon color fallback.
 */
export class DileCard extends LitElement {
    static styles = [
      css`
        * {
          box-sizing: border-box;
        }
        :host {
          display: flex;
          flex-direction: column;
          border: var(--dile-card-border, 1px solid #ccc);
          border-radius: var(--dile-card-border-radius, 0.5rem);
          background-color: var(--dile-card-background-color, #fff);
          color: var(--dile-card-text-color, #303030);
          text-align: var(--dile-card-text-align, left);
          font-weight: var(--dile-card-font-weight, normal);
          box-shadow: var(--dile-card-box-shadow, 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1));
        }
        :host([grey]) {
          background-color: var(--dile-card-grey-background-color, #f4f4f4);
          color: var(--dile-card-grey-text-color, #303030);
        }
        .card-icon {
          display: flex;
          padding-right: var(--dile-card-padding-x, 1rem);
          padding-left: var(--dile-card-padding-x, 1rem);
          padding-top: var(--dile-card-padding-y, 1rem);
          --dile-icon-color: var(--dile-card-icon-color, var(--dile-on-background-color, #888));
        }

        :host([grey]) .card-icon {
          --dile-icon-color: var(--dile-card-icon-color, var(--dile-card-grey-text-color, #303030));
        }

        .card-title, main, footer {
          padding-right: var(--dile-card-padding-x, 1rem);
          padding-left: var(--dile-card-padding-x, 1rem);
        }
        .card-title {
          padding-top: var(--dile-card-padding-y, 1rem);
          font-size: var(--dile-card-title-font-size, 1.5rem);
          font-weight: var(--dile-card-title-font-weight, 300);
          color: var(--dile-card-title-color, var(--dile-card-text-color, #303030));
          margin: 0;
          margin-bottom: var(--dile-card-title-margin-bottom, 0);
        }
        .card-title-with-icon {
          padding-top: var(--dile-card-title-padding-top-with-icon, 0.75rem);
        }
        main {
          padding-top: var(--dile-card-padding-y, 1rem);
          padding-bottom: var(--dile-card-padding-y, 1rem);
          flex-grow: 1;
        }
        footer {
          border-top: var(--dile-card-footer-border-separator, 1px solid #ccc);
          padding-top: var(--dile-card-footer-padding-top, 0.75rem);
          padding-bottom: var(--dile-card-padding-y, 1rem);
          background-color: var(--dile-card-footer-background-color, transparent);
          overflow: hidden;
          border-bottom-left-radius: var(--dile-card-border-radius, 0.5rem);
          border-bottom-right-radius: var(--dile-card-border-radius, 0.5rem);
        }
        :host([shadow-none]) {
          box-shadow: var(--dile-card-box-shadow, 0 0 #0000);
        }
        :host([shadow-sm]) {
          box-shadow: var(--dile-card-box-shadow, 0 1px 2px 0 rgb(0 0 0 / 0.05));
        }
        :host([shadow-md]) {
          box-shadow: var(--dile-card-box-shadow, 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1));
        }
        :host([shadow-lg]) {
          box-shadow: var(--dile-card-box-shadow, 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1));
        }
        :host([shadow-xl]) {
          box-shadow: var(--dile-card-box-shadow, 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1));
        }
        :host([shadow-2xl]) {
          box-shadow: var(--dile-card-box-shadow, 0 25px 50px -12px rgb(0 0 0 / 0.25));
        }

      `
    ];

    static get properties() {
      return {
        /** Title of the card (it was `title` up to version 3). Ignored when the `title` slot has content. */
        heading: { type: String },
        /** Heading level (`aria-level`) of the title (it was `titleLevel` up to version 3). Attribute `headinglevel`. */
        headingLevel: { type: Number },
        /**
         * Icon shown above the title, in the dile-iconlib `"family.name"` format (e.g. `"lucide.star"`).
         * Import its glyph separately.
         */
        icon: { type: String }
      };
    }

    constructor() {
      super();
      this.headingLevel = 2; // sensible default to avoid forcing h1 in page context
    }

    render() {
      return html`
        ${this.iconTemplate}
        ${this.titleTemplate}
        <main>
          <slot></slot>
        </main>
        ${this.footerTemplate}
      `;
    }

    /** @private Template of the icon. */
    get iconTemplate() {
      return this.icon
          ? html`<div class="card-icon"><dile-iconlib icon="${this.icon}"></dile-iconlib></div>`
          : '';
    }

    /**
     * Template of the title. Subclasses override it.
     * @protected
     */
    get titleTemplate() {
      // Allow consumers to provide a custom title slot (e.g. an h2/h3) to control heading semantics
      if (this.hasSlot('title')) {
        const titleClass = this.icon ? 'card-title card-title-with-icon' : 'card-title';
        return html`<div class="${titleClass}"><slot name="title"></slot></div>`;
      }

      if (this.heading) {
        const titleClass = this.icon ? 'card-title card-title-with-icon' : 'card-title';
        return html`<div class="${titleClass}" role="heading" aria-level="${this.headingLevel}">${this.heading}</div>`;
      }
      return '';
    }


    /**
     * Template of the footer.
     * @protected
     */
    get footerTemplate() {
      return html`
        ${this.hasSlot('footer') 
          ? html`
            <footer>
                <slot name="footer"></slot>
            </footer>
            `
          : ''
        }
      `;
    }
    
    /**
     * Tells whether the card has light DOM content assigned to a named slot.
     * @param {string} name - Name of the slot.
     * @returns {boolean} `true` when a child has `slot="<name>"`.
     */
    hasSlot(name) {
        return this.querySelector(`[slot="${name}"]`) !== null;
    }
}