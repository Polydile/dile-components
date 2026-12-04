import { html, css } from 'lit';
import '@dile/ui/components/spinner/spinner.js';

export const loadingStyles = css`
    .loading {
      padding: var(--dile-crud-list-loading-padding, 3rem 1rem);
      text-align: center;
    }
`

/**
 * Adds a `loading` state and a spinner template to a component.
 *
 * @cssprop [--dile-crud-list-loading-padding=3rem 1rem] - Padding of the loading area, when the component includes `loadingStyles`.
 */
export const DileLoading = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** Whether the component is loading data. While `true`, the component shows a spinner. */
      loading: { type: Boolean }
    };
  }

  constructor() {
    super();
    this.loading = true;
  }

  /** @private Template of the loading spinner. */
  get loadingTemplate() {
    return html`
      <div class="loading">
          <dile-spinner active></dile-spinner>
      </div>
    `;
  }
}