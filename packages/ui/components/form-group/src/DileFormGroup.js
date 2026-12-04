import { LitElement, html, css, nothing } from 'lit';

/**
 * Groups related form fields under a title, with a visual separation (`variant`) and an
 * automatic column layout. The columns collapse to one when the component itself (not
 * the viewport) is narrower than `breakpoint`, measured with a `ResizeObserver`.
 *
 * Children of the default slot can use `data-span="2"` or `data-span="full"` to take
 * more columns (ignored when collapsed). The fields are wrapped in an element with
 * `role="group"`, labelled by the title and described by the description.
 *
 * @slot - Form fields, laid out in `columns`.
 * @slot left - Fields for the left column of the split layout, rendered before the default slot.
 * @slot right - Fields for the right column of the split layout.
 * @slot label - Custom title, replacing the `label` property (e.g. `<h3 slot="label">`).
 * @cssprop [--dile-form-group-margin=0 0 1.5rem] - Margin of the component.
 * @cssprop --dile-form-group-padding - Inner padding. Defaults to `1rem 0 0` (line), `1rem` (box) or `0` (plain).
 * @cssprop [--dile-form-group-gap=0 1rem] - Gap between fields (rows and columns), also in the split layout.
 * @cssprop --dile-form-group-line-color - Color of the top line (line variant) and of the border (box variant). Defaults to `--dile-secondary-dark-color`, then `#888` in the line variant, and `#ccc` in the box variant.
 * @cssprop --dile-form-group-border-top - Top border in the line variant. Defaults to `1px solid` with the line color.
 * @cssprop --dile-form-group-border - Border in the box variant. Defaults to `1px solid` with the line color.
 * @cssprop [--dile-form-group-border-radius=0.5rem] - Border radius in the box variant.
 * @cssprop [--dile-form-group-background-color=transparent] - Background in the box variant.
 * @cssprop [--dile-form-group-header-margin-bottom=0.75rem] - Space between the header and the fields.
 * @cssprop --dile-form-group-label-color - Color of the title. Defaults to `--dile-secondary-dark-color`, then `#888`.
 * @cssprop [--dile-form-group-label-font-size=1.1rem] - Font size of the title.
 * @cssprop [--dile-form-group-label-font-weight=300] - Font weight of the title.
 * @cssprop --dile-form-group-description-color - Color of the description. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-form-group-description-font-size=0.875rem] - Font size of the description.
 * @cssprop [--dile-form-group-split-columns=1fr 1fr] - Grid template columns of the left / right layout.
 * @cssprop --dile-secondary-dark-color - Theme color used as fallback for the line and title colors. Defaults to `#888`.
 * @cssprop --dile-on-background-color - Theme color used as fallback for the description color. Defaults to `#303030`.
 */
export class DileFormGroup extends LitElement {
  static styles = [
    css`
      * {
        box-sizing: border-box;
      }
      :host {
        display: block;
        margin: var(--dile-form-group-margin, 0 0 1.5rem);
      }
      :host([hidden]) {
        display: none;
      }

      .group {
        padding: var(--dile-form-group-padding, 1rem 0 0);
        border-top: var(--dile-form-group-border-top, 1px solid var(--dile-form-group-line-color, var(--dile-secondary-dark-color, #888)));
      }
      :host([variant="box"]) .group {
        padding: var(--dile-form-group-padding, 1rem);
        border: var(--dile-form-group-border, 1px solid var(--dile-form-group-line-color, #ccc));
        border-radius: var(--dile-form-group-border-radius, 0.5rem);
        background-color: var(--dile-form-group-background-color, transparent);
      }
      :host([variant="plain"]) .group {
        padding: var(--dile-form-group-padding, 0);
        border: none;
      }

      header {
        margin-bottom: var(--dile-form-group-header-margin-bottom, 0.75rem);
      }
      .label {
        margin: 0;
        color: var(--dile-form-group-label-color, var(--dile-secondary-dark-color, #888));
        font-size: var(--dile-form-group-label-font-size, 1.1rem);
        font-weight: var(--dile-form-group-label-font-weight, 300);
      }
      .description {
        margin: 0.25rem 0 0;
        color: var(--dile-form-group-description-color, var(--dile-on-background-color, #303030));
        font-size: var(--dile-form-group-description-font-size, 0.875rem);
        opacity: 0.8;
      }

      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dile-form-group-gap, 0 1rem);
        align-items: start;
      }
      :host([columns="2"]) .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      :host([columns="3"]) .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .grid ::slotted([data-span="2"]) {
        grid-column: span 2;
      }
      .grid ::slotted([data-span="full"]) {
        grid-column: 1 / -1;
      }

      .split {
        display: grid;
        grid-template-columns: var(--dile-form-group-split-columns, 1fr 1fr);
        gap: var(--dile-form-group-gap, 0 1rem);
        align-items: start;
      }
      .split-column {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .split:not(.has-content) {
        display: none;
      }

      :host([collapsed]) .grid,
      :host([collapsed]) .split {
        grid-template-columns: minmax(0, 1fr);
      }
      :host([collapsed]) .grid ::slotted([data-span]) {
        grid-column: auto;
      }
    `
  ];

  static get properties() {
    return {
      /** Title of the group. When empty (and the `label` slot is empty) no header is rendered. */
      label: { type: String },
      /** Help text shown below the title, linked to the group with `aria-describedby`. */
      description: { type: String },
      /** When set, the title is exposed as a heading of this level (`role="heading"`, `aria-level`). Ignored when the `label` slot is used. */
      labelLevel: { type: Number, attribute: 'label-level' },
      /** Number of columns (`1`, `2` or `3`) for the fields of the default slot. */
      columns: { type: Number, reflect: true },
      /** Width of the component, in pixels, below which every layout collapses to one column. `0` never collapses. */
      breakpoint: { type: Number },
      /** Visual preset: `line` (top line separator), `box` (bordered panel) or `plain` (no decoration). */
      variant: { type: String, reflect: true },
      /** Read only. Set and reflected by the component when its width is below `breakpoint`, so it can be styled with `dile-form-group[collapsed]`. */
      collapsed: { type: Boolean, reflect: true },
      _hasSplitContent: { state: true },
      _hasLabelSlot: { state: true },
    };
  }

  constructor() {
    super();
    this.columns = 1;
    this.breakpoint = 600;
    this.variant = 'line';
    this.collapsed = false;
    this._hasSplitContent = false;
    this._hasLabelSlot = false;
    this._width = null;
    this._resizeObserver = new ResizeObserver((entries) => {
      this._width = entries[0].contentRect.width;
      this._updateCollapsed();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this._resizeObserver.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._resizeObserver.disconnect();
  }

  updated(changedProperties) {
    if (changedProperties.has('breakpoint')) {
      this._updateCollapsed();
    }
  }

  _updateCollapsed() {
    if (this._width === null) return;
    this.collapsed = this.breakpoint > 0 && this._width < this.breakpoint;
  }

  render() {
    const hasHeader = this.label || this.description || this._hasLabelSlot;
    return html`
      <div
        class="group"
        role="group"
        aria-labelledby=${this.label || this._hasLabelSlot ? 'label' : nothing}
        aria-describedby=${this.description ? 'description' : nothing}
      >
        <header ?hidden=${!hasHeader}>
          ${this.labelTemplate}
          ${this.description ? html`<p id="description" class="description">${this.description}</p>` : ''}
        </header>
        <div class="split ${this._hasSplitContent ? 'has-content' : ''}">
          <div class="split-column"><slot name="left" @slotchange=${this._onSplitSlotChange}></slot></div>
          <div class="split-column"><slot name="right" @slotchange=${this._onSplitSlotChange}></slot></div>
        </div>
        <div class="grid">
          <slot></slot>
        </div>
      </div>
    `;
  }

  /**
   * Template of the title, with the `label` slot.
   * @protected
   */
  get labelTemplate() {
    const useHeadingRole = this.labelLevel && !this._hasLabelSlot;
    return html`
      <div
        id="label"
        class="label"
        role=${useHeadingRole ? 'heading' : nothing}
        aria-level=${useHeadingRole ? this.labelLevel : nothing}
      >
        <slot name="label" @slotchange=${this._onLabelSlotChange}>${this.label}</slot>
      </div>
    `;
  }

  _onSplitSlotChange() {
    const slots = this.shadowRoot.querySelectorAll('slot[name="left"], slot[name="right"]');
    this._hasSplitContent = [...slots].some((slot) => slot.assignedNodes().length > 0);
  }

  _onLabelSlotChange(e) {
    this._hasLabelSlot = e.target.assignedNodes().length > 0;
  }
}
