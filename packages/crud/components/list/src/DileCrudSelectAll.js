import { LitElement, html, css } from 'lit';
import '@dile/ui/components/button/button.js';
import '@dile/iconlib/material-icons/check-box-outline-blank.js';
import '@dile/iconlib/material-icons/arrow-drop-down.js';
import '@dile/iconlib/material-icons/check-box.js';
import '@dile/iconlib/material-icons/highlight-off.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * "Select" menu of `dile-crud-list`: options to select the items of the page or all matching
 * items, and to clear the selection. Its custom properties are documented in `dile-crud-list`.
 * @internal
 */
export class DileCrudSelectAll  extends DileI18nMixin(LitElement) {

  static get styles() {
    return css`
      :host {
        display: block;
        /* The outer values, read here because the rule below sets the same properties on dile-button */
        --_outer-menu-background-color: var(--dile-menu-overlay-background-color);
        --_outer-menu-color: var(--dile-menu-overlay-color);
        --_outer-menu-border-radius: var(--dile-menu-overlay-border-radius);
        --_outer-menu-box-shadow: var(--dile-menu-overlay-box-shadow);
        --_outer-button-background-color: var(--dile-button-background-color);
        --_outer-button-text-color: var(--dile-button-text-color);
        --_outer-button-border-width: var(--dile-button-border-width);
        --_outer-button-border-color: var(--dile-button-border-color);
        --_outer-button-border-radius: var(--dile-button-border-radius);
        --_outer-button-hover-background-color: var(--dile-button-hover-background-color);
        --_outer-button-hover-text-color: var(--dile-button-hover-text-color);
        --_outer-button-hover-border-color: var(--dile-button-hover-border-color);
        --_outer-button-icon-hover-color: var(--dile-button-icon-hover-color);
        --_dile-crud-select-all-outer-button-icon-color: var(--dile-button-icon-color, var(--dile-on-primary-color, #ffffff));
      }
      dile-menu-overlay {
        --dile-menu-overlay-background-color: var(--dile-crud-menu-background-color, var(--_outer-menu-background-color));
        --dile-menu-overlay-color: var(--dile-crud-menu-color, var(--_outer-menu-color));
        --dile-menu-overlay-border-radius: var(--dile-crud-menu-border-radius, var(--_outer-menu-border-radius));
        --dile-menu-overlay-box-shadow: var(--dile-crud-menu-box-shadow, var(--_outer-menu-box-shadow));
      }
      .drop {
        --dile-icon-size: var(--dile-crud-select-all-arrow-size, var(--dile-crud-select-all-checkbox-size, 1.5rem));
      }
      dile-button {
        display: flex;
        align-items: center;
        --dile-button-background-color: var(--dile-crud-select-all-background-color, var(--_outer-button-background-color));
        --dile-button-text-color: var(--dile-crud-select-all-text-color, var(--_outer-button-text-color));
        --dile-button-border-width: var(--dile-crud-select-all-border-width, var(--_outer-button-border-width));
        --dile-button-border-color: var(--dile-crud-select-all-border-color, var(--_outer-button-border-color));
        --dile-button-border-radius: var(--dile-crud-select-all-border-radius, var(--_outer-button-border-radius));
        --dile-button-hover-background-color: var(--dile-crud-select-all-hover-background-color, var(--_outer-button-hover-background-color));
        --dile-button-hover-text-color: var(--dile-crud-select-all-hover-text-color, var(--_outer-button-hover-text-color));
        --dile-button-hover-border-color: var(--dile-crud-select-all-hover-border-color, var(--_outer-button-hover-border-color));
        --dile-button-icon-color: var(--dile-crud-select-all-checkbox-color, var(--_dile-crud-select-all-outer-button-icon-color));
        --dile-button-icon-hover-color: var(--dile-crud-select-all-hover-text-color, var(--_outer-button-icon-hover-color));
        --dile-button-font-size: var(--dile-crud-select-all-font-size, var(--dile-crud-list-options-font-size, 1rem));
        --dile-button-font-weight: var(--dile-crud-select-all-font-weight, var(--dile-crud-list-options-font-weight, bold));
        --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
        --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
        --dile-button-padding-y: var(--dile-crud-select-all-padding-y, var(--dile-crud-list-options-padding-y, 0.5rem));
        --dile-button-padding-x: var(--dile-crud-select-all-padding-x, var(--dile-crud-list-options-padding-x, 0.8rem));
      }

      dile-button div {
        max-width: 130px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
      dile-button div {
        margin-right: 0.5rem;
        display: inline-block;
      }
      .desk {
        display: none;
      }
      .content {
        padding: 0.5rem;
        font-size: 1rem;
      } 
      /* Native buttons, so they get the focus with Tab and activate with Enter and Space.
         Same space between options as between the separator line and the text of .clear */
      .option {
        display: flex;
        align-items: center;
        width: 100%;
        box-sizing: border-box;
        cursor: pointer;
        margin: 0.75rem 0;
        padding: 0;
        border: none;
        border-radius: 3px;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
      }
      .option:focus-visible {
        outline: 2px solid var(--dile-crud-select-all-focus-outline-color, #2563eb);
        outline-offset: 2px;
      }
      .option.disabled {
        cursor: default;
      }
      /* With the limit message below the label, the icon stays next to the first line */
      .option.has-limit {
        align-items: flex-start;
      }
      .option.disabled .label {
        opacity: 0.6;
      }
      .option.disabled dile-icon {
        --dile-icon-color: var(--dile-crud-select-all-overlay-checkbox-disabled-color, #c0c0c0);
      }
      .text {
        display: flex;
        flex-direction: column;
      }
      .limit {
        margin-top: 0.125rem;
        font-size: var(--dile-crud-select-all-limit-font-size, 0.8rem);
        line-height: 1.25;
        color: var(--dile-crud-select-all-limit-color, inherit);
      }
      /* The same space above the first option as below the last one (.clear) */
      .option:first-child {
        margin-top: 0.25rem;
      }
      /* A separate element, so the focus outline of .clear doesn't wrap the line */
      .separator {
        border-top: 1px solid var(--dile-crud-select-all-separator-color, #ddd);
      }
      /* The bottom margin plus the padding of .content matches the space above the text */
      .clear {
        margin-bottom: 0.25rem;
      }
      .option dile-icon {
        --dile-icon-size: var(--dile-crud-select-all-checkbox-size, 1.5rem);
        --dile-icon-color: var(--dile-crud-select-all-overlay-checkbox-color, var(--dile-crud-menu-color, var(--_outer-menu-color, #303030)));
        margin-right: 0.5rem;
      }

      @media(min-width: 700px) {
        .desk {
          display: inline;
        }
      }

      @media(min-width: 500px) {
        dile-menu-overlay {
          --dile-menu-overlay-width: 420px;
        }
      }
    `;
  }

  static get properties() {
    return {
      mainChecked: { type: Boolean },
      pageChecked: { type: Boolean },
      allChecked: { type: Boolean },
      pageSize: { type: Number },
      numItems: { type: Number },
      disablePagination: { type: Boolean },
      maxBatchActionItems: { type: Number },
      selectedCount: { type: Number },
      arrowIcon: { type: String },
    };
  }

  constructor() {
    super();
    this.checked = false;
    this.disablePagination = false;
    this.selectedCount = 0;
    this.arrowIcon = 'material.arrow-drop-down';
  }

  render() {
    return this.elementTemplate;
  }

  get elementTemplate() {
    return html`
        <dile-menu-overlay>
          <dile-button no-wrap small .icon="${this.selectIcon(this.mainChecked)}" slot="trigger">
            <div>${this.translations.select} <span class="desk">${this.translations.all}</span></div>
            <dile-icon .icon=${this.arrowIcon} class="drop"></dile-icon>
          </dile-button>
          <div slot="content" class="content">
            ${this.disablePagination
              ? ''
              : this.optionTemplate(
                  this.translations.all_in_page,
                  this.pageItemsCount,
                  this.pageChecked,
                  this.checkPageItems,
                  this.translations.select_page_limit_exceeded
                )
            }
            ${this.optionTemplate(
              this.translations.select_matching,
              this.numItems,
              this.allChecked,
              this.checkAllItems,
              this.translations.select_matching_limit_exceeded
            )}
            ${this.clearSelectionTemplate}
          </div>
        </dile-menu-overlay>
      `;
  }

  // Options over the limit are shown disabled instead of hidden, with the reason just below
  // their label, so the user knows why they can't select those items. They use aria-disabled
  // instead of disabled so they stay in the tab order and keyboard users can reach that reason.
  optionTemplate(label, count, checked, handler, limitMessage) {
    const disabled = this.exceedsLimit(count);
    return html`
      <button
        type="button"
        class="option ${disabled ? 'disabled has-limit' : ''}"
        aria-pressed=${checked ? 'true' : 'false'}
        aria-disabled=${disabled ? 'true' : 'false'}
        @click=${disabled ? null : handler}
      >
        <dile-icon .icon=${this.selectIcon(checked)} class="drop"></dile-icon>
        <span class="text">
          <span class="label">${label} (${count})</span>
          ${disabled
            ? html`<span class="limit">${limitMessage(this.maxBatchActionItems)}</span>`
            : ''
          }
        </span>
      </button>
    `;
  }

  // Always visible so the user knows it exists, disabled while nothing is selected.
  get clearSelectionTemplate() {
    const disabled = !(this.selectedCount > 0);
    return html`
      <div class="separator" aria-hidden="true"></div>
      <button
        type="button"
        class="option clear ${disabled ? 'disabled' : ''}"
        aria-disabled=${disabled ? 'true' : 'false'}
        @click=${disabled ? null : this.clearSelection}
      >
        <dile-icon icon="material.highlight-off" class="drop"></dile-icon>
        <span class="label">${this.translations.clear_selection}${disabled ? '' : ` (${this.selectedCount})`}</span>
      </button>
    `;
  }

  get pageItemsCount() {
    return this.pageSize > this.numItems ? this.numItems : this.pageSize;
  }

  exceedsLimit(count) {
    return Number.isFinite(this.maxBatchActionItems) && count > this.maxBatchActionItems;
  }

  selectIcon(checked) {
    return checked ? 'material.check-box' : 'material.check-box-outline-blank';
  }

  checkPageItems(e) {
    if(! this.pageChecked) {
      this.mainChecked = true;
      this.pageChecked = true;
      this.allChecked = false;
    } else {
      this.mainChecked = false;
      this.pageChecked = false;
      this.allChecked = false;
    }
    this.dispatchCheked();
  } 

  checkAllItems(e) {
    if(! this.allChecked) {
      this.mainChecked = true;
      this.pageChecked = false;
      this.allChecked = true;
    } else {
      this.mainChecked = false;
      this.pageChecked = false;
      this.allChecked = false;
    }
    this.dispatchCheked();
  }

  dispatchCheked() {
    this.dispatchEvent(new CustomEvent('crud-select-all', {
      bubbles: true,
      composed: true,
      detail: {
        pageChecked: this.pageChecked,
        allChecked: this.allChecked,
      }
    }));
  }

  // Unchecking both options makes dile-crud-list empty the selection, including the items
  // checked one by one.
  clearSelection() {
    this.reset();
  }

  reset() {
    this.resetWithoutDispatch();
    this.dispatchCheked();
  }

  resetWithoutDispatch() {
    this.mainChecked = false;
    this.pageChecked = false;
    this.allChecked = false;
  }
}