import { LitElement, html, css } from 'lit';
import '@dile/ui/components/switch/switch.js';
import '@dile/ui/components/spinner/spinner-icon.js';
import '../../ajax/ajax.js';
import { RequestApiAdapter } from '../../../lib/RequestApiAdapter.js';

/**
 * Switch (`dile-switch`) that saves its state on the server as soon as the user toggles it. The body,
 * `{ value }` adapted with `requestApiAdapter.adaptBooleanValue()`, is sent with `dile-ajax` to
 * `endpoint`. When the request fails, the switch goes back to its previous state. The events of the
 * inner `dile-switch` (`dile-switch-changed`) bubble out of the component too.
 *
 * @fires dile-ajax-switch-success - When the request succeeds. `detail`: the `detail` of the `ajax-success` event of `dile-ajax` (the server JSON). Bubbles and is composed.
 * @fires dile-ajax-switch-error - When the request fails and the value is reverted. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`. Bubbles and is composed.
 */
export class DileAjaxSwitch extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      .switch-container {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      dile-spinner-icon {
        flex-shrink: 0;
      }
    `
  ];

  static get properties() {
    return {
      /** State of the switch. Reverted when the request fails. */
      value: { type: Boolean },
      /** URL where the request is sent. */
      endpoint: { type: String },
      /** Label shown when the switch is on. */
      checkedLabel: { type: String },
      /** Label shown when the switch is off. */
      uncheckedLabel: { type: String },
      /** Accessible name of the switch: what it turns on or off. Needed when `checkedLabel` and `uncheckedLabel` only tell the state ("Yes" / "No"). The current label becomes the description. Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
      /** Reflected. `true` while a request is running: the switch is disabled and a spinner is shown. */
      loading: { type: Boolean, reflect: true },
      /** HTTP method of the request: `get`, `post`, `put`, `delete` or `patch`. */
      method: { type: String },
      /** Request adapter (`RequestApiAdapter`); its `adaptBooleanValue(data)` builds the request body. */
      requestApiAdapter: { type: Object },
    };
  }

  constructor() {
    super();
    this.requestApiAdapter = new RequestApiAdapter();
    this.method = 'patch';
    this.loading = false;
  }

  render() {
    return html`
      <dile-ajax
        id="elajax"
        method="${this.method}"
        url="${this.endpoint}"
        @ajax-success="${this.doSuccessAjax}"
        @ajax-error="${this.doErrorAjax}"
      ></dile-ajax>
      <div class="switch-container">
        <dile-switch
          ?disabled=${this.loading} 
          ?checked=${this.value}
          useReactiveLabels
          checkedLabel="${this.checkedLabel}"
          uncheckedLabel="${this.uncheckedLabel}"
          .accessibleLabel=${this.accessibleLabel}
          @dile-switch-changed=${this.save}
        ></dile-switch>
        <dile-spinner-icon ?active=${this.loading}></dile-spinner-icon>
      </div>
    `;
  }

  /**
   * Sends the new state of the switch to the server, unless a request is already running.
   * @param {CustomEvent} e - The `dile-switch-changed` event, with `detail.checked`.
   */
  save(e) {
    if(!this.loading) {
      this.loading = true;
      this.value = e.detail.checked;
      let data = {
        value: this.value
      }
      let elajax = this.shadowRoot.getElementById('elajax');
      elajax.data = this.requestApiAdapter.adaptBooleanValue(data);
      elajax.generateRequest();
    }
  }

  /** @private Reverts the value and dispatches `dile-ajax-switch-error`. */
  doErrorAjax(e) {
    this.loading = false;
    this.value = !this.value;
    this.dispatchEvent(new CustomEvent('dile-ajax-switch-error', {
      detail: e.detail,
      composed: true,
      bubbles: true,
    }));
  }

  /** @private Dispatches `dile-ajax-switch-success`. */
  doSuccessAjax(e) {
    this.loading = false;
    this.dispatchEvent(new CustomEvent('dile-ajax-switch-success', {
      detail: e.detail,
      composed: true,
      bubbles: true,
    }));
  }
}

