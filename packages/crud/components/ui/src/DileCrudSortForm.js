import { LitElement, html, css } from 'lit';
import '@dile/ui/components/order-switch/order-switch.js';
import '@dile/ui/components/radio-group/radio-group.js';
import '@dile/ui/components/radio-group/radio.js';
import '@dile/iconlib/material-icons/sort.js';
import '../crud-list-options.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Sort control of the CRUD toolbar: a `dile-crud-list-options` button that opens a list of sort
 * options, each one with a radio to select the field and an order switch for the direction.
 *
 * @fires sort-changed - When the user selects a sort field or changes a direction. Does not bubble. `detail`: `{ sortField, sortDirection }`.
 * @cssprop --dile-primary-color - Icon color of the radios.
 * @cssprop --dile-crud-order-switch-icon-color - Icon color of the order switches. Defaults to `--dile-secondary-color`, then `#888`.
 * @cssprop --dile-secondary-color - Theme color used for the icons of the order switches.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the sort button and the round icon.
 * @cssprop [--dile-on-crud-action-color=#fff] - Text color of the sort button.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Outline color of the focused round icon.
 * @cssprop --dile-crud-action-border-color - Border color of the sort button, also of the round icon. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-width - Border width of the sort button, also of the round icon (`0` by default). Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-radius - Border radius of the sort button, also of the round icon (`50%` by default). Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-background-color - Background color on hover of the sort button. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-text-color - Text and icon color on hover of the sort button. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-border-color - Border color on hover of the sort button. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-icon-size - Icon size of the sort button. Defaults to `--dile-button-icon-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-round-icon-size - Icon size of the round button on narrow screens. Defaults to `--dile-icon-size`, then `24px`.
 * @cssprop [--dile-crud-action-round-icon-padding=0.5rem] - Space around the icon of the round button on narrow screens.
 * @cssprop --dile-crud-action-icon-separation - Space between the icon and the text of the sort button. Defaults to `--dile-button-icon-separation`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-options-menu-background-color - Background color of the menu. Defaults to `--dile-primary-light-color`.
 * @cssprop --dile-crud-list-options-menu-color - Text color of the menu. Defaults to `--dile-on-primary-light-color`.
 * @cssprop [--dile-crud-list-options-menu-padding=0.5rem] - Padding of the menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the sort button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the sort button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the sort button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the sort button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the sort button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the sort button.
 */
export class DileCrudSortForm extends DileI18nMixin(LitElement) {
  static styles = [
    css`
        :host {
            display: block;
        }
        div {
            display: flex;
            align-items: center;
            margin-bottom: 0.1rem;
        }
        .selected {
            font-weight: bold;
        }
        dile-radio-group {
            margin-top: 10px;
        }
        dile-radio {
            margin-right: 0.2rem;
            --dile-icon-color: var(--dile-primary-color);
        }
        dile-order-switch {
            margin-bottom: 0;
            --dile-icon-color: var(--dile-crud-order-switch-icon-color, var(--dile-secondary-color, #888));
        }
    `
  ];

  static get properties() {
    return {
      /** Sort options of the resource config (`sort.options`): objects `{ name, label, direction }`. */
      sortOptions: { type: Array },
      /** Name of the selected sort field. */
      sortField: { type: String },
      /** Selected sort direction (`asc` or `desc`). */
      sortDirection: { type: String },
      /**
       * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.sort"`.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /**
       * Side of the button the menu is aligned with: `"right"` (default) or `"left"`.
       * @type {'right'|'left'}
       */
      menuAlign: { type: String },
    };
  }

  constructor() {
    super();
    this.sortOptions = [];
  }

  // Reflects a sort that was already applied elsewhere (e.g. a DataGrid column header
  // click) without re-dispatching sort-changed. The inner <dile-radio-group> will echo a
  // "changed" event when its value catches up with `sortField`; radioGroupChanged()
  // ignores it because the value already matches the current `sortField`.
  /**
   * Shows a sort that was applied elsewhere (e.g. a data grid header) without dispatching `sort-changed`.
   * @param {string} sortField - Name of the sort field.
   * @param {string} sortDirection - `asc` or `desc`.
   */
  syncSort(sortField, sortDirection) {
    this.sortField = sortField;
    this.sortDirection = sortDirection;
  }

  render() {
    return html`
        <dile-crud-list-options class="action-controller" .icon=${this.icon || 'material.sort'} .menuAlign=${this.menuAlign} label="${this.translations.sort_label}">
            <dile-radio-group 
                name="selector" 
                @dile-radio-group-changed=${this.radioGroupChanged}
                value="${this.sortField}"
            >
                ${this.sortOptions.map(option => html`
                    <div class="${this.sortField === option.name ? 'selected' : ''}">
                        <dile-radio
                            groupName="selector"
                            radioId="${option.name}"
                            ?checked=${this.sortField === option.name}
                            value="${option.name}"
                        ></dile-radio>
                        <dile-order-switch
                            label="${option.label}"
                            name="${option.name}"
                            value="${option.direction}"
                            ?selected=${this.sortField === option.name}
                            @element-changed=${this.elementChanged}
                        ></dile-order-switch>
                    </div>
                `)}
            </dile-radio-group>
        </dile-crud-list-options> 
    `;
  }

  /** @private Handles a change of an order switch. */
  elementChanged(e) {
    this.sortField = e.detail.name;
    this.sortDirection = e.detail.value;
    this.dispatchChanged();
  }

  /** @private Handles a change of the selected field. */
  radioGroupChanged(e) {
    // <dile-radio-group> can't tell a user click from a programmatic value update, so it
    // also fires when its value is synced from `sortField` (via syncSort() or a click on an
    // order-switch label). Those echoes always carry the current `sortField`; a real radio
    // click always carries a different one, so this is the only check needed.
    if (e.detail.value === this.sortField) {
      return;
    }
    this.sortField = e.detail.value;
    this.sortDirection = this.getDirection(this.sortField);
    this.dispatchChanged();
  }

  /** @private Returns the direction of the order switch of a field. */
  getDirection(field) {
    if(field) {
      const orderSwitch = this.shadowRoot.querySelector(`dile-order-switch[name="${field}"]`);
      return orderSwitch ? orderSwitch.value : undefined;
    }
  }

  /** @private Dispatches `sort-changed`. */
  dispatchChanged() {
    this.dispatchEvent(new CustomEvent('sort-changed', {
      detail: {
        sortField: this.sortField,
        sortDirection: this.sortDirection,
      }
    }));
  }
}