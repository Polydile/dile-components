import { LitElement, html, css } from 'lit';
import '@dile/ui/components/avatar/avatar.js';
import '@dile/ui/components/badge/badge.js';
import '@dile/iconlib/lucide-icons/user.js';
import '@dile/iconlib/lucide-icons/building-2.js';

// Item of the custom design: the avatar and the badge belong to the item template, not to the CRUD.
export class DemoClientStyledItem extends LitElement {
  static styles = [
    css`
      :host {
        display: flex;
        align-items: center;
        gap: 14px;
        --dile-avatar-size: 40px;
        --dile-avatar-font-family: 'Inter', sans-serif;
        --dile-avatar-two-letters-font-size: 12px;
        --dile-avatar-background-color: #e0f2fe;
        --dile-avatar-color: #075985;
        --dile-badge-background-color: #f0f9ff;
        --dile-badge-text-color: #075985;
        --dile-badge-border-width: 1px;
        --dile-badge-border-color: #bae6fd;
        --dile-badge-font-size: 12px;
        --dile-badge-font-weight: 500;
      }
      .alternate {
        --dile-avatar-background-color: #d1fae0;
        --dile-avatar-color: #0d441a;
      }
      .name {
        margin-bottom: 4px;
        color: #1a73e8;
        font-weight: 600;
        line-height: 1.3;
      }
    `
  ];

  static get properties() {
    return {
      client: { type: Object }
    };
  }

  render() {
    const { id, name, type } = this.client;
    return html`
      <dile-avatar class=${id % 2 ? '' : 'alternate'} initial=${name} letters="2" aria-hidden="true"></dile-avatar>
      <div>
        <div class="name">${name}</div>
        <dile-badge icon=${type === 'Empresa' ? 'lucide.building-2' : 'lucide.user'}>${type}</dile-badge>
      </div>
    `;
  }
}
if (!customElements.get('demo-client-styled-item')) {
  customElements.define('demo-client-styled-item', DemoClientStyledItem);
}
