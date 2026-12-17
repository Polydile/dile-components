import { html, css, LitElement } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DileSelectableItem } from "../../../mixins/selectable/index.js";
import { opensElsewhere } from "../../../lib/link/link.js";
import '../../icon/icon.js';

/**
 * A tab of `dile-tabs`. Renders a button, or a native link when `href` is set, with the
 * `tab` role, an optional icon before the label and a selection line below it.
 *
 * @slot - Label of the tab.
 * @cssprop --dile-tab-text-color - Text color. Defaults to `--dile-on-primary-color`, then `#666`.
 * @cssprop --dile-tab-background-color - Background color. Defaults to `--dile-primary-color`, then `#eee`.
 * @cssprop --dile-tab-selected-text-color - Text color of the selected tab. Defaults to `--dile-on-primary-dark-color`, then `#000`.
 * @cssprop --dile-tab-selected-background-color - Background color of the selected tab. Defaults to `--dile-primary-dark-color`, then `#888`.
 * @cssprop [--dile-tab-padding=8px 12px 6px 12px] - Padding of the label.
 * @cssprop [--dile-tab-selected-line-height=5px] - Height of the selection line.
 * @cssprop --dile-tab-selected-line-color - Color of the selection line. Defaults to `--dile-secondary-color`, then `#333`.
 * @cssprop [--dile-tab-border-radius=4px] - Top-left and top-right border radius.
 * @cssprop [--dile-tab-bottom-border-radius=0] - Bottom-left and bottom-right border radius. Use it with `--dile-tab-selected-line-height: 0` for pill-like tabs.
 * @cssprop [--dile-tab-margin=0 3px] - Margin of the tab, which separates it from the others.
 * @cssprop [--dile-tab-border=none] - Border of the tab.
 * @cssprop [--dile-tab-selected-border=none] - Border of the selected tab.
 * @cssprop [--dile-tab-selected-box-shadow=none] - Box shadow of the selected tab.
 * @cssprop [--dile-tab-font-weight=normal] - Font weight.
 * @cssprop --dile-tab-selected-font-weight - Font weight of the selected tab. Defaults to `--dile-tab-font-weight`, then `normal`.
 * @cssprop [--dile-tab-font-size=1rem] - Font size.
 * @cssprop [--dile-tab-text-transform=uppercase] - Text transform of the label.
 * @cssprop [--dile-tab-icon-size=1.25em] - Size of the icon, relative to the font size of the tab by default.
 * @cssprop [--dile-tab-icon-gap=0.5em] - Space between the icon and the label.
 * @cssprop --dile-tab-icon-color - Color of the icon. Defaults to `--dile-tab-text-color`, then `--dile-on-primary-color`, then `#666`.
 * @cssprop --dile-tab-selected-icon-color - Color of the icon of the selected tab. Defaults to `--dile-tab-selected-text-color`, then `--dile-on-primary-dark-color`, then `#000`.
 * @cssprop [--dile-tab-focus-ring-width=2px] - Width of the keyboard focus ring.
 * @cssprop [--dile-tab-focus-ring-color=currentColor] - Color of the keyboard focus ring.
 * @cssprop [--dile-tab-focus-ring-offset=-2px] - Offset of the keyboard focus ring. Negative values draw it inside the tab.
 * @cssprop --dile-primary-color - Theme color, fallback of the tab background.
 * @cssprop --dile-on-primary-color - Theme color on primary, fallback of the tab text.
 * @cssprop --dile-primary-dark-color - Theme dark color, fallback of the selected tab background.
 * @cssprop --dile-on-primary-dark-color - Theme color on primary dark, fallback of the selected tab text.
 * @cssprop --dile-secondary-color - Theme secondary color, fallback of the selection line.
 */
export class DileTab  extends DileSelectableItem(LitElement) {

  static get properties() {
    return {
      /** URL of the tab. When set, the tab renders a native link (`<a>`), so selecting it navigates. Clicks with a modifier key (Ctrl, Cmd, Shift, Alt) don't select it. */
      href: { type: String },
      /** `target` of the link (e.g. `_blank`). Only used with `href`. */
      target: { type: String },
      /**
       * Icon shown before the label: a dile-iconlib `"family.name"` string (e.g. `"lucide.clock"`; import
       * its module) or a Lit template set as a property. It is decorative: the label names the tab.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /**
       * Shows only the icon. The label still names the tab for screen readers and is shown as a tooltip.
       * Ignored without an `icon`. `dile-tabs` manages it when it has `collapse-labels`. Attribute `icon-only`.
       */
      iconOnly: { type: Boolean, reflect: true, attribute: 'icon-only' },
      /** If this tab is in the page tab sequence. dile-tabs keeps it true only on one of its tabs */
      tabbable: { type: Boolean, attribute: false },
      /** Id of the panel controlled by this tab (resolved in the same DOM scope as the tab) */
      controls: { type: String },
      /** Panel element controlled by this tab. Takes precedence over controls */
      controlsElement: { type: Object, attribute: false },
    };
  }

  constructor() {
    super();
    this.tabbable = true;
    this.iconOnly = false;
  }

  static get styles() {
    return css`
      :host {
        display: inline-block;
        margin: var(--dile-tab-margin, 0 3px);
      }
      .tab {
        appearance: none;
        display: block;
        box-sizing: border-box;
        width: 100%;
        margin: 0;
        padding: 0;
        font: inherit;
        letter-spacing: inherit;
        word-spacing: inherit;
        text-align: inherit;
        text-transform: inherit;
        text-decoration: none;
        border-top-left-radius: var(--dile-tab-border-radius, 4px);
        border-top-right-radius: var(--dile-tab-border-radius, 4px);
        border-bottom-left-radius: var(--dile-tab-bottom-border-radius, 0);
        border-bottom-right-radius: var(--dile-tab-bottom-border-radius, 0);
        transition: all 0.3s ease;
        color: var(--dile-tab-text-color, var(--dile-on-primary-color, #666));
        background-color: var(--dile-tab-background-color, var(--dile-primary-color, #eee));
        cursor: pointer;
        border: var(--dile-tab-border, none);
        font-weight: var(--dile-tab-font-weight, normal);
        font-size: var(--dile-tab-font-size, 1rem);
        --dile-icon-size: var(--dile-tab-icon-size, 1.25em);
        --dile-icon-color: var(--dile-tab-icon-color, var(--dile-tab-text-color, var(--dile-on-primary-color, #666)));
      }
      .tab:focus-visible {
        outline: var(--dile-tab-focus-ring-width, 2px) solid var(--dile-tab-focus-ring-color, currentColor);
        outline-offset: var(--dile-tab-focus-ring-offset, -2px);
        transition-property: background-color, color;
      }
      .label {
        display: block;
        padding: var(--dile-tab-padding, 8px 12px 6px 12px);
        text-transform: var(--dile-tab-text-transform, uppercase);
        white-space: nowrap;
      }
      .with-icon {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: var(--dile-tab-icon-gap, 0.5em);
        vertical-align: top;
      }
      dile-icon {
        flex: none;
      }
      :host([icon-only]) .text {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      .selected {
        background-color: var(--dile-tab-selected-background-color, var(--dile-primary-dark-color, #888));
        color: var(--dile-tab-selected-text-color, var(--dile-on-primary-dark-color, #000));
        border: var(--dile-tab-selected-border, none);
        box-shadow: var(--dile-tab-selected-box-shadow, none);
        font-weight: var(--dile-tab-selected-font-weight, var(--dile-tab-font-weight, normal));
        --dile-icon-color: var(--dile-tab-selected-icon-color, var(--dile-tab-selected-text-color, var(--dile-on-primary-dark-color, #000)));
      }
      .mark {
        display: block;
        height: var(--dile-tab-selected-line-height, 5px);
        width: 0;
        background-color: var(--dile-tab-selected-line-color, var(--dile-secondary-color, #333));
        transition: width 0.3s ease;
      }
      .markselected {
        width: 100%;
      }
      .line {
        display: flex;
        justify-content: center;
      }
    `;
  }

  render() {
    const tabClass = `tab ${this.selected ? 'selected' : ''}`;
    const ariaSelected = this.selected ? 'true' : 'false';
    const tabindex = this.tabbable ? '0' : '-1';
    if (this.href) {
      return html`
        <a
          href="${this.href}"
          target="${ifDefined(this.target)}"
          class="${tabClass}"
          role="tab"
          aria-selected="${ariaSelected}"
          tabindex="${tabindex}"
          @pointerenter="${this._updateTooltip}"
          @click="${this._onLinkClick}"
          @keydown="${this._onLinkKeydown}"
        >${this.tabTemplate}</a>
      `;
    }
    return html`
      <button
        type="button"
        class="${tabClass}"
        role="tab"
        aria-selected="${ariaSelected}"
        tabindex="${tabindex}"
        @pointerenter="${this._updateTooltip}"
        @click="${this.select}"
      >${this.tabTemplate}</button>
    `;
  }

  /** @private Template of the icon, if any, and the label. */
  get labelTemplate() {
    if (!this.icon) {
      return html`<slot></slot>`;
    }
    return html`<span class="with-icon"><dile-icon .icon="${this.icon}" aria-hidden="true"></dile-icon><span class="text"><slot></slot></span></span>`;
  }

  /** @private Template of the label and the selection line. */
  get tabTemplate() {
    return html`
      <span class="label">${this.labelTemplate}</span>
      <span class="line">
        <span class="mark ${this.selected ? 'markselected' : ''}"></span>
      </span>
    `;
  }

  /** Shows the label as a tooltip while it is hidden. */
  _updateTooltip(e) {
    const label = this.icon && this.iconOnly ? this.textContent.trim() : '';
    if (label) {
      e.currentTarget.title = label;
    } else {
      e.currentTarget.removeAttribute('title');
    }
  }

  _onLinkClick(e) {
    if (!opensElsewhere(e)) {
      this.select();
    }
  }

  // A native link is only activated with Enter
  _onLinkKeydown(e) {
    if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        e.currentTarget.click();
      }
    }
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    this._updateAriaControls();
  }

  // The element with role="tab" lives in this shadow root, so an aria-controls IDREF
  // can't reach the panel. ARIA element reflection can point to elements in an ancestor scope.
  _updateAriaControls() {
    const tab = this.shadowRoot?.querySelector('.tab');
    if (!tab || !('ariaControlsElements' in Element.prototype)) {
      return;
    }
    const panel = this.controlsElement
      ?? (this.controls ? this.getRootNode().getElementById?.(this.controls) : null);
    tab.ariaControlsElements = panel ? [panel] : null;
  }

  /**
   * Moves the focus to the inner element with the `tab` role.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    this.shadowRoot?.querySelector('.tab')?.focus(options);
  }
}
