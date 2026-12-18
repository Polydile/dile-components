import { html, css, LitElement } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import '../../spinner/spinner-icon.js';
import '@dile/iconlib/dile-iconlib.js';
import '../../icon/icon.js';

/**
 * Button with theme styles, an optional icon (a dile-iconlib `"family.name"` string or a Lit template) and a loading
 * state with a spinner. It is form-associated: with `type="submit"` it submits its closest
 * `<form>` (sending its `name`/`value` pair) and with `type="reset"` it resets it.
 *
 * @slot - Default slot: the label of the button.
 * @cssprop [--dile-button-padding-y=0.5rem] - Vertical padding.
 * @cssprop [--dile-button-padding-x=0.8rem] - Horizontal padding.
 * @cssprop [--dile-button-border-radius=2rem] - Border radius.
 * @cssprop [--dile-button-width=auto] - Width of the inner button (use `100%` with a block-level host for a full-width button).
 * @cssprop [--dile-button-justify-content=center] - Horizontal alignment of the content (icon and label).
 * @cssprop [--dile-button-text-align=center] - Alignment of the label lines when the text wraps.
 * @cssprop [--dile-button-border-width=3px] - Border width.
 * @cssprop --dile-button-border-color - Border color. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop --dile-button-background-color - Background color. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-button-text-color - Text color. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop [--dile-button-font-size=1rem] - Font size. The icon and spinner sizes are calculated from it.
 * @cssprop [--dile-button-font-weight=bold] - Font weight.
 * @cssprop --dile-button-font-family - Font family. Defaults to the font the browser gives to its buttons. The font of the page is not inherited: set its name here, e.g. `'Inter', sans-serif`.
 * @cssprop [--dile-button-text-transform=none] - Text transform.
 * @cssprop [--dile-button-letter-spacing=0] - Letter spacing.
 * @cssprop [--dile-button-box-shadow=none] - Box shadow.
 * @cssprop --dile-button-hover-background-color - Background color on hover. Defaults to `--dile-button-background-color`, then `--dile-primary-light-color`, then `#f3f3ae`.
 * @cssprop --dile-button-hover-text-color - Text color on hover. Defaults to `--dile-button-text-color`, then `--dile-on-primary-light-color`, then `#303030`.
 * @cssprop --dile-button-hover-border-color - Border color on hover. Defaults to `--dile-button-border-color`, then `--dile-primary-color`, then `#666666`.
 * @cssprop [--dile-button-ring-color=#12c9e9] - Color of the focus ring.
 * @cssprop [--dile-button-ring-offset-width=3px] - Width of the focus ring.
 * @cssprop --dile-button-disabled-background-color - Background color when disabled or loading. Defaults to `--dile-button-background-color`, then `#ccc`.
 * @cssprop --dile-button-disabled-border-color - Border color when disabled or loading. Defaults to `--dile-button-border-color`, then `#bbb`.
 * @cssprop --dile-button-disabled-text-color - Text color when disabled or loading. Defaults to `--dile-button-text-color`, then `#999`.
 * @cssprop [--dile-button-spinner-gap=0.5rem] - Space between the label and the loading spinner.
 * @cssprop --dile-button-spinner-size - Size of the loading spinner. Defaults to `0.8` times `--dile-button-font-size`.
 * @cssprop [--dile-button-icon-separation=0.3rem] - Space between the icon and the label (only when there is a label).
 * @cssprop --dile-button-icon-size - Size of the icon. Defaults to `1.125` times `--dile-button-font-size`.
 * @cssprop --dile-button-icon-color - Color of the icon. Defaults to `--dile-button-text-color`, then `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-button-icon-hover-color - Color of the icon on hover. Defaults to `--dile-button-hover-text-color`, then `--dile-button-text-color`, then `--dile-on-primary-light-color`, then `#303030`.
 * @cssprop --dile-primary-color - Theme color used as the background fallback (and the hover border fallback).
 * @cssprop --dile-primary-dark-color - Theme color used as the border fallback.
 * @cssprop --dile-primary-light-color - Theme color used as the hover background fallback.
 * @cssprop --dile-on-primary-color - Theme color used as the text, icon and spinner color fallback.
 * @cssprop --dile-on-primary-light-color - Theme color used as the hover text fallback.
 */
export class DileButton extends LitElement {

  static formAssociated = true;

  static get properties() {
    return {
      /** Disables the button. Reflected to the `disabled` attribute, which applies the disabled styles. */
      disabled: { type: Boolean, reflect: true },
      /** Shows a loading spinner (instead of the icon) and blocks the interaction while it is `true`. */
      loading: { type: Boolean, reflect: true },
      /** Name of the button, sent with `value` when it submits a form. Reflected to the attribute. */
      name: { type: String, reflect: true },
      /** Type of the button: `"button"`, `"submit"` (submits the closest form) or `"reset"` (resets it). */
      type: { type: String },
      /** Value sent for `name` when this button submits the form. */
      value: { type: String },
      /**
       * Icon to display: a dile-iconlib `"family.name"` string (e.g. `"lucide.rocket"`, `"material.home"`;
       * import its module) or a Lit template set as a property (e.g. `.icon=${closeIcon}` from `@dile/icons`,
       * an SVG or an `<img>`). When empty, the button is a plain text button.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /** Icon placement relative to the label: `"left"` (default) or `"right"`. */
      iconPosition: { type: String, reflect: true, attribute: 'icon-position' },
      /** Prevent the label from wrapping into several lines. */
      noWrap: { type: Boolean, reflect: true, attribute: 'no-wrap' },
      /** Accessible name for the button. Required when the button only shows an icon. */
      label: { type: String },
      /** Accessible description of the button, applied as aria-description (e.g. a related validation message). */
      accessibleDescription: { type: String },
      _hasText: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();
    this.disabled = false;
    this.loading = false;
    this.type = "button";
    /** @type {string|import('lit').TemplateResult} */
    this.icon = "";
    this.iconPosition = "left";
    this.noWrap = false;
    this.label = "";
    this._hasText = true;
    this._internals = this.attachInternals();
  }

  connectedCallback() {
    super.connectedCallback();
    // Seed the layout state before the first slotchange so an icon-only button
    // does not flash the text-spacing margin on first paint.
    this._hasText = this._detectText();
  }

  static get styles() {
    return css`
      :host {
        display: inline-block;
        border-radius: var(--dile-button-border-radius, 2rem);
      }
      button {
        cursor: pointer;
        width: var(--dile-button-width, auto);
        display: flex;
        align-items: center;
        justify-content: var(--dile-button-justify-content, center);
        text-align: var(--dile-button-text-align, center);
        padding-top: var(--dile-button-padding-y, 0.5rem);
        padding-bottom: var(--dile-button-padding-y, 0.5rem);
        padding-right: var(--dile-button-padding-x, 0.8rem);
        padding-left: var(--dile-button-padding-x, 0.8rem);
        border-radius: var(--dile-button-border-radius, 2rem);
        border-width:  var(--dile-button-border-width, 3px);
        border-color:  var(--dile-button-border-color, var(--dile-primary-dark-color, #12354d));
        background-color: var(--dile-button-background-color, var(--dile-primary-color, #7BB93D));
        transition-property: background-color, color, border-color;
        transition-duration: 0.3s;
        transition-timing-function: ease-in-out;
        border-style: solid;
        color: var(--dile-button-text-color, var(--dile-on-primary-color, #fff));
        font-size: var(--dile-button-font-size, 1rem);
        font-weight: var(--dile-button-font-weight, bold);
        font-family: var(--dile-button-font-family, revert);
        text-transform: var(--dile-button-text-transform, none);
        letter-spacing: var(--dile-button-letter-spacing, 0);
        user-select: none;
        box-shadow: var(--dile-button-box-shadow, none);
        --dile-icon-color: var(--dile-button-icon-color, var(--dile-button-text-color, var(--dile-on-primary-color, #fff)));
      }
      button:hover {
        background-color: var(--dile-button-hover-background-color, var(--dile-button-background-color, var(--dile-primary-light-color, #f3f3ae)));
        color: var(--dile-button-hover-text-color, var(--dile-button-text-color, var(--dile-on-primary-light-color, #303030)));
        border-color:  var(--dile-button-hover-border-color, var(--dile-button-border-color, var(--dile-primary-color, #666666)));
        --dile-icon-color: var(--dile-button-icon-hover-color, var(--dile-button-hover-text-color, var(--dile-button-text-color, var(--dile-on-primary-light-color, #303030))));
      }
      button:focus-visible {
        outline: 2px solid var(--dile-button-ring-color, #12c9e9);
        outline-offset: 2px;
        box-shadow: 0 0 0 calc(0px + var(--dile-button-ring-offset-width, 3px)) var(--dile-button-ring-color, #12c9e9);
        border-color: var(--dile-button-ring-color, #12c9e9);
      }

      :host([disabled]) button {
        cursor: auto;
        background-color: var(--dile-button-disabled-background-color, var(--dile-button-background-color, #ccc));
        color: var(--dile-button-disabled-text-color, var(--dile-button-text-color, #999));
        border-color: var(--dile-button-disabled-border-color, var(--dile-button-border-color, #bbb));
      }
      :host([disabled]) button:focus {
        outline: none;
        box-shadow: none;

      }
      :host([disabled]) button:active {
        outline: none;
        border-color: #aaa;
        box-shadow: none;
      }
      :host([disabled]) {
        pointer-events: none;
      }

      :host([loading]) button {
        cursor: auto;
        background-color: var(--dile-button-disabled-background-color, var(--dile-button-background-color, #ccc));
        color: var(--dile-button-disabled-text-color, var(--dile-button-text-color, #999));
        border-color: var(--dile-button-disabled-border-color, var(--dile-button-border-color, #bbb));
      }
      :host([loading]) button:focus {
        outline: none;
        box-shadow: none;
      }
      :host([loading]) button:active {
        outline: none;
        border-color: #aaa;
        box-shadow: none;
      }
      :host([loading]) {
        pointer-events: none;
      }

      :host([no-wrap]) button {
        white-space: nowrap;
      }

      dile-spinner-icon {
        --dile-icon-size: var(--dile-button-spinner-size, calc(var(--dile-button-font-size, 1rem) * 0.8));
        --dile-icon-color: var(--dile-on-primary-color, #fff);
      }
      button.has-text dile-spinner-icon {
        margin-left: var(--dile-button-spinner-gap, 0.5rem);
      }

      .button-icon {
        display: flex;
        align-items: center;
        --dile-icon-size: var(--dile-button-icon-size, calc(var(--dile-button-font-size, 1rem) * 1.125));
      }
      /* The icon-to-text separation is only applied when the button has a label,
         so an icon-only button stays perfectly centered with no dead space. */
      button.has-text .button-icon.icon-left {
        margin-right: var(--dile-button-icon-separation, 0.3rem);
      }
      button.has-text .button-icon.icon-right {
        margin-left: var(--dile-button-icon-separation, 0.3rem);
      }
    `;
  }

  render() {
    const showIcon = !!this.icon && !this.loading;
    return html`
      <button
        class=${classMap({ 'has-text': this._hasText })}
        @click=${this._onClick}
        ?disabled=${this.disabled || this.loading}
        type=${this.type || "button"}
        aria-label=${ifDefined(this._computedAriaLabel)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-description=${ifDefined(this.accessibleDescription || undefined)}
      >
        ${showIcon && this.iconPosition !== 'right' ? this.iconTemplate : ''}
        <slot @slotchange=${this._onSlotChange}></slot>
        ${showIcon && this.iconPosition === 'right' ? this.iconTemplate : ''}
        ${this.loading ? html`<dile-spinner-icon active></dile-spinner-icon>` : ''}
      </button>
    `;
  }

  /**
   * Template of the icon. Subclasses override it to render other kinds of icons.
   * @protected
   */
  get iconTemplate() {
    const side = this.iconPosition === 'right' ? 'icon-right' : 'icon-left';
    if (typeof this.icon !== 'string') {
      return html`
        <dile-icon
          class="button-icon ${side}"
          .icon=${this.icon}
          aria-hidden="true"
        ></dile-icon>
      `;
    }
    return html`
      <dile-iconlib
        class="button-icon ${side}"
        icon=${this.icon}
        aria-hidden="true"
      ></dile-iconlib>
    `;
  }

  get _computedAriaLabel() {
    return this.label || undefined;
  }

  _detectText() {
    if (this.textContent && this.textContent.trim().length > 0) return true;
    return this.childElementCount > 0;
  }

  _onSlotChange(e) {
    const nodes = e.target.assignedNodes({ flatten: true });
    this._hasText = nodes.some(node =>
      node.nodeType === Node.ELEMENT_NODE ||
      (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '')
    );
  }

  _onClick(e) {
    if (this.disabled || this.loading) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (this.type === "submit") {
      const form = this._internals.form;
      if (form) {
        this._internals.setFormValue(this.value ?? null);
        form.requestSubmit();
        this._internals.setFormValue(null);
      }
    } else if (this.type === "reset") {
      this._internals.form?.reset();
    }
  }
}
