import { LitElement, html, css } from 'lit';
import '../../ajax/ajax.js';
import { RequestApiAdapter } from '../../../lib/RequestApiAdapter.js';

/**
 * Wrapper that sends an Ajax request with the value of the slotted select every time it dispatches
 * `change`. The body is `{ [dataFieldName]: value }`, adapted by `requestApiAdapter.adaptValueRequestData()`,
 * sent with `dile-ajax` to `endpoint`.
 * Same as `dile-ajax-change`, with a `select` slot and the `ajax-success` / `ajax-error` event names.
 *
 * @fires ajax-success - When the request succeeds. `detail`: the `detail` of the `ajax-success` event of `dile-ajax` (the server JSON). Bubbles and is composed.
 * @fires ajax-error - When the request fails. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`. Bubbles and is composed.
 * @slot select - The select (e.g. a `dile-select`) whose value is sent. It must have a `value` property and dispatch `change` (bubbling and composed).
 */
export class DileSelectAjaxChange extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** Last value sent, read from the `value` of the slotted element when it changes. */
      value: { type: String },
      /** URL where the request is sent. */
      endpoint: { type: String },
      /** `true` while a request is running. Changes made meanwhile are not sent. */
      loading: { type: Boolean },
      /** HTTP method of the request: `get`, `post`, `put`, `delete` or `patch`. */
      method: { type: String },
      /** Request adapter. Its `adaptValueRequestData(data)` method receives `{ [dataFieldName]: value }` and returns the request body. Defaults to a `RequestApiAdapter`, which sends the object as it is. */
      requestApiAdapter: { type: Object },
      /** Name of the field that carries the value in the request body. */
      dataFieldName: { type: String },
    };
  }

  constructor() {
    super();
    this.requestApiAdapter = new RequestApiAdapter();
    this.method = 'patch';
    this.dataFieldName = 'value';
    /** @private Bound `change` listener of the slotted element. */
    this.changeHandler = this.onSelectChange.bind(this);
    /** @private The `slot` element. */
    this.slotElement = null;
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
      <slot name="select"></slot>
    `;
  }

  firstUpdated() {
    const slot = this.shadowRoot.querySelector('slot[name="select"]');
    if (!slot) {
      throw new Error('slot with name="select" not found');
    }
    
    this.slotElement = slot;
    slot.addEventListener('slotchange', () => {
      this.handleSlotChange();
    });
    
    // Trigger initial slot change
    this.handleSlotChange();
  }

  /** @private Listens to the `change` event of the element assigned to the slot. */
  handleSlotChange() {
    const [element] = this.slotElement.assignedElements({ flatten: true });
    
    // Remove listener from previous element if exists
    if (this.currentElement) {
      this.currentElement.removeEventListener('change', this.changeHandler);
    }
    
    if (element) {
      this.currentElement = element;
      element.addEventListener('change', this.changeHandler);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.currentElement) {
      this.currentElement.removeEventListener('change', this.changeHandler);
    }
  }

  /**
   * Sends the new value of the slotted element to the server, unless a request is already running.
   * @param {Event} e - The `change` event of the slotted element.
   */
  onSelectChange(e) {
    if (!this.loading) {
      this.loading = true;
      this.value = e.target.value;
      let data = {};
      data[this.dataFieldName] = this.value;
      let elajax = this.shadowRoot.getElementById('elajax');
      elajax.data = this.adaptRequestData(data);
      elajax.generateRequest();
    }
  }

  /**
   * @private
   * Builds the request body with `requestApiAdapter.adaptValueRequestData()`. Adapters without that
   * method (written before it existed) send the data as it is.
   */
  adaptRequestData(data) {
    if (this.requestApiAdapter && typeof this.requestApiAdapter.adaptValueRequestData === 'function') {
      return this.requestApiAdapter.adaptValueRequestData(data);
    }
    return data;
  }

  /** @private Handles the error of the request and dispatches `ajax-error`. */
  doErrorAjax(e) {
    this.loading = false;
    this.dispatchEvent(new CustomEvent('ajax-error', {
      detail: e.detail,
      bubbles: true,
      composed: true,
    }));
  }

  /** @private Handles the success of the request and dispatches `ajax-success`. */
  doSuccessAjax(e) {
    this.loading = false;
    this.dispatchEvent(new CustomEvent('ajax-success', {
      detail: e.detail,
      bubbles: true,
      composed: true,
    }));
  }
}
