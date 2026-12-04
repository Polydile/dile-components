import { LitElement, html, css } from "lit";

/**
 * Block that reserves some height and always shows an active `dile-spinner` centered in it.
 * Useful as a placeholder while a section loads. The `dile-spinner` custom properties also apply.
 *
 * @cssprop [--dile-spinner-block-height=120px] - Height of the block.
 * @cssprop [--dile-spinner-block-justify-content=center] - Horizontal alignment of the spinner.
 * @cssprop [--dile-spinner-block-align-items=center] - Vertical alignment of the spinner.
 */
export class DileSpinnerBlock extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      .loading {
        height: var(--dile-spinner-block-height, 120px); 
        display: flex; 
        justify-content: var(--dile-spinner-block-justify-content, center); 
        align-items: var(--dile-spinner-block-align-items, center); 
      }
    `;
  }

  render() {
    return html`
      <section class="loading">
        <dile-spinner active></dile-spinner>
      </section>
    `;
  }
}