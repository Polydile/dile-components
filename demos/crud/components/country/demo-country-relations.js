import { LitElement, html, css } from 'lit';
import { boardGameConfig } from '../board-game/boardGameConfig.js';
import '../board-game/demo-board-game-form.js';
import '../board-game/demo-board-game-item.js';
import '../board-game/demo-change-essential-action.js'

export class DemoCountryRelations extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      boardGameConfig: { type: Object },
      country: { type: Object },
    };
  }

  constructor() {
    super();
    this.boardGameConfig = boardGameConfig.getConfig();
  }

  firstUpdated() {
    console.log(this.country);
  }

  render() {
    return html`
    ${this.country
      ? html `
        <dile-crud
          heading="Juegos de ${this.country.name}"
          .config="${this.boardGameConfig}"
          belongsTo="country"
          relationId="${this.country.id}"
        ></dile-crud>  
      `
      : ''
    }
    
    `;
  }
}
if (!customElements.get('demo-country-relations')) {
  customElements.define('demo-country-relations', DemoCountryRelations);
}
