import { LitElement, html, css } from 'lit';
import { boardGameConfig } from './boardGameConfig.js';
import './demo-board-game-form.js';
import './demo-board-game-item.js';
import './demo-change-essential-action.js';
import './demo-change-name-action.js';

export class DemoBoardGamesCrudSideSheet extends LitElement {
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
    this.config = {
      ...boardGameConfig.getConfig(),
      // Insert and update forms in side sheets instead of centred modals.
      insertOperation: { type: 'modal', placement: 'end' },
      updateOperation: { type: 'modal', placement: 'end' },
    };
  }

  render() {
    return html`
      <dile-crud
        heading="Board games"
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
if (!customElements.get('demo-board-game-crud-side-sheet')) {
  customElements.define('demo-board-game-crud-side-sheet', DemoBoardGamesCrudSideSheet);
}
