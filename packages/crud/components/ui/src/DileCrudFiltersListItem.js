import { LitElement, html, css } from 'lit';
import '@dile/ui/components/chip/chip.js';

/**
 * Chip of an active filter, used inside `dile-crud-filters-list`.
 * @internal
 */
export class DileCrudFiltersListItem extends LitElement {
    static styles = [
        css`
            :host {
                display: inline-block;
                /* The outer values, read here because the rule below sets the same properties on dile-chip */
                --_outer-chip-background-color: var(--dile-chip-background-color);
                --_outer-chip-text-color: var(--dile-chip-text-color);
                --_outer-chip-icon-color: var(--dile-chip-icon-color);
                --_outer-chip-border-radius: var(--dile-chip-border-radius);
                --_outer-chip-padding-x: var(--dile-chip-padding-x);
                --_outer-chip-padding-y: var(--dile-chip-padding-y);
                --_outer-chip-font-size: var(--dile-chip-font-size);
                --_outer-chip-icon-size: var(--dile-chip-icon-size);
                --_outer-chip-icon-separation: var(--dile-chip-icon-separation);
            }
            dile-chip {
                --dile-chip-background-color: var(--dile-crud-filter-chip-background-color, var(--_outer-chip-background-color));
                --dile-chip-text-color: var(--dile-crud-filter-chip-text-color, var(--_outer-chip-text-color));
                --dile-chip-icon-color: var(--dile-crud-filter-chip-icon-color, var(--_outer-chip-icon-color));
                --dile-chip-border-radius: var(--dile-crud-filter-chip-border-radius, var(--_outer-chip-border-radius));
                --dile-chip-padding-x: var(--dile-crud-filter-chip-padding-x, var(--_outer-chip-padding-x));
                --dile-chip-padding-y: var(--dile-crud-filter-chip-padding-y, var(--_outer-chip-padding-y));
                --dile-chip-font-size: var(--dile-crud-filter-chip-font-size, var(--_outer-chip-font-size));
                --dile-chip-icon-size: var(--dile-crud-filter-chip-icon-size, var(--_outer-chip-icon-size));
                --dile-chip-icon-separation: var(--dile-crud-filter-chip-icon-separation, var(--_outer-chip-icon-separation));
            }
        `
    ];

    static get properties() {
      return {
        name: { type: String },
        active: { type: Boolean },
        label: { type: String },
      };
    }
    render() {
        return html`
           ${this.active
            ? html`<dile-chip name="${ this.name }">${ this.label }</dile-chip>`
            : ''
        }
        `;
    }
}