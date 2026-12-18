import { LitElement, html, css } from 'lit';

export class DemoClientItem extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      client: { type: Object }
    };
  }

  render() {
    return html`${this.client.name} - ${this.client.type} (${this.client.created})`;
  }
}
if (!customElements.get('demo-client-item')) {
  customElements.define('demo-client-item', DemoClientItem);
}
