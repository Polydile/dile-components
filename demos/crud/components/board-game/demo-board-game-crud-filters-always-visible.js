import { LitElement, html, css } from 'lit';
import { boardGameConfig } from './boardGameConfig.js';
import './demo-board-game-form.js';
import './demo-board-game-item.js';
import './demo-change-essential-action.js';
import './demo-change-name-action.js';
export class DemoBoardGamesCrudFiltersAlwaysVisible extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
        --dile-crud-h1-font-weight: 300;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = boardGameConfig.getConfig();
  }

  render() {
    return html`
      <dile-crud
        heading="Board games"
        filtersAlwaysVisible
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
if (!customElements.get('demo-board-game-crud-filters-always-visible')) {
  customElements.define('demo-board-game-crud-filters-always-visible', DemoBoardGamesCrudFiltersAlwaysVisible);
}
