import { DileCrudFilters } from './DileCrudFilters.js';
import { html, css } from 'lit';
import '@dile/ui/components/card/card.js';

/**
 * Always-visible version of `dile-crud-filters`: the filters form inside a card, in a responsive
 * grid, instead of behind a button.
 *
 * @cssprop [--dile-crud-filters-inline-margin=0.5rem 0] - Margin of the card.
 * @cssprop --dile-crud-filters-inline-background-color - Background color of the card. Defaults to `--dile-gray-very-light-color`, then `#f5f5f5`.
 * @cssprop --dile-crud-filters-inline-text-color - Text color of the card. Defaults to `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop [--dile-crud-filters-inline-border=none] - Border of the card.
 * @cssprop [--dile-crud-filters-inline-gap=1rem] - Gap between the fields, from 500px of viewport width.
 * @cssprop [--dile-crud-filters-inline-columns-medium=1fr 1fr] - Grid columns of the form from 500px of viewport width.
 * @cssprop [--dile-crud-filters-inline-columns-large=1fr 1fr 1fr] - Grid columns of the form from 1200px of viewport width.
 * @cssprop --dile-gray-very-light-color - Theme color used as the background of the card.
 * @cssprop --dile-on-gray-very-light-color - Theme color used as the text color of the card.
 * @omitinherited cssprop --dile-crud-list-options-*
 * @omitinherited cssprop --dile-crud-action-*
 */
export class DileCrudFiltersInline extends DileCrudFilters {
  static get styles() {
    return css`
      :host {
          display: block;
      }
      dile-card {
          margin: var(--dile-crud-filters-inline-margin, 0.5rem 0) !important;
          --dile-card-background-color: var(--dile-crud-filters-inline-background-color, var(--dile-gray-very-light-color, #f5f5f5));
          --dile-card-text-color: var(--dile-crud-filters-inline-text-color, var(--dile-on-gray-very-light-color, #303030));
          --dile-card-border: var(--dile-crud-filters-inline-border, none);
      }
      dile-crud-filters-form {
          display: grid;
          align-items: center;
      }
      @media (min-width: 500px) {
          dile-crud-filters-form {
              gap: var(--dile-crud-filters-inline-gap, 1rem);
              grid-template-columns: var(--dile-crud-filters-inline-columns-medium, 1fr 1fr);
          }
      }
      @media (min-width: 1200px) {
          dile-crud-filters-form {
              grid-template-columns: var(--dile-crud-filters-inline-columns-large, 1fr 1fr 1fr);
          }
      }
    `;
  }

  render() {
      return html`
        <dile-card>
          ${this.formTemplate}
        </dile-card>
    `
    }
}
