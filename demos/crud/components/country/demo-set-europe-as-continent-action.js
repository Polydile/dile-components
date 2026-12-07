import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';

export class DemoSetEuropeAsContinentAction extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      country: { type: Object }
    };
  }

  render() {
    return html`
    <p>Do you really want to set Europe as continent of ${this.country?.name}?</p>
    `;
  }
}
if (!customElements.get('demo-set-europe-as-continent-action')) {
  customElements.define('demo-set-europe-as-continent-action', DemoSetEuropeAsContinentAction);
}
