import { LitElement, html, css } from 'lit';
import './demo-board-game-item.js';
import { boardGameConfig } from './boardGameConfig.js';

export class DemoBoardGameList extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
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
      <dile-crud-list
        .config="${this.config}"
        pageSize="15"
      ></dile-crud-list>
    `;
  }

}
if (!customElements.get('demo-board-game-list')) {
  customElements.define('demo-board-game-list', DemoBoardGameList);
}