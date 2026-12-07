```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { DileFormValidation } from '@dile/validation';
import '@dile/ui/components/input/input.js';

export class DemoChangeNameAction extends DileFormValidation(DileForm(LitElement)) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      actionIds: { type: Array }
    };
  }

  constructor() {
    super();
    this.actionIds = [];
  }

  render() {
    return html`
      <p>Please inform a new name for the element:</p>
      <dile-input name="name" label="Name" required></dile-input>
    `;
  }
}
customElements.define('demo-change-name-action', DemoChangeNameAction);
</script>
```