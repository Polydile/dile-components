import { LitElement, html, css } from 'lit';
import '@dile/crud/components/crud/crud.js';
import { clientConfig, clientStyledConfig } from './clientConfig.js';
import './demo-client-form.js';
import './demo-client-item.js';
import './demo-client-styled-item.js';

export class DemoClientCrud extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** Uses the config with the options of the custom design. */
      styled: { type: Boolean },
      /** For a CRUD inside another container. */
      flat: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.styled = false;
    this.flat = false;
    this.normalConfig = clientConfig.getConfig();
    this.styledConfig = clientStyledConfig.getConfig();
  }

  render() {
    return html`
      <dile-crud
        ?flat=${this.flat}
        heading="Clientes"
        subheading="Gestiona tu cartera de clientes, etiquetas y acciones en lote."
        .config="${this.styled ? this.styledConfig : this.normalConfig}"
        language="es"
      ></dile-crud>
    `;
  }
}
if (!customElements.get('demo-client-crud')) {
  customElements.define('demo-client-crud', DemoClientCrud);
}
