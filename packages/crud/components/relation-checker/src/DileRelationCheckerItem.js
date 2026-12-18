import { LitElement, html, css } from 'lit';
import { live } from 'lit/directives/live.js';
import '@dile/ui/components/checkbox/checkbox.js';
import '@dile/ui/components/tooltip/chip-tooltip.js';

/**
 * One checkbox of `dile-relation-checker`, with an optional tooltip.
 *
 * @fires relation-item-changed - When the checkbox changes. `detail`: `{ item, checked }`. Bubbles and is composed.
 * @internal
 */
export class DileRelationCheckerItem extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
        --dile-checkbox-size: var(--dile-relation-checker-checkbox-size, var(--relation-checker-checkbox-size, 24px));
      }
      div.item {
        display: flex;
        align-items: center;
        margin: 0 0 0.6rem;
        padding-bottom: 0.1rem;
        border-bottom: 1px solid #ddd;
      }
      div.grow {
        flex-grow: 1;
      }
      dile-chip-tooltip {
        margin-right: 0.5rem;
      }
      .onlyicon {
        --dile-chip-tooltip-padding: 0.15rem;
        --dile-chip-tooltip-icon-size: var(--dile-relation-checker-tooltip-icon-size, var(--relation-checker-tooltip-icon-size, 18px));
      }
    `
  ];
  
  static get properties() {
    return {
      /** The item, `{ label, id, checked }`. */
      item: { type: Object },
      /** Tooltip text. No tooltip when empty. */
      tooltip: { type: String }, 
    };
  }

  render() {
    return html`
      <div class="item">
        <div class="grow">
          <dile-checkbox 
            name="${this.item.id}"
            @dile-checkbox-changed=${this.checkboxChanged}
            .checked=${live(Boolean(this.item.checked))}
          >${this.item.label}</dile-checkbox>
        </div>
        ${this.tooltip
          ? html`<dile-chip-tooltip class="onlyicon" message="${this.tooltip}" position="left"></dile-chip-tooltip>`
          : ''
        }
      </div>    
    `;
  }

  /** @private Dispatches `relation-item-changed`. */
  checkboxChanged(e) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('relation-item-changed', { 
      bubbles: true,
      composed: true,
      detail: { 
        item: this.item,
        checked: e.detail.checked
      }
    }));
  }

}