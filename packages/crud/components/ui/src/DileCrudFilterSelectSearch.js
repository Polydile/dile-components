import { DileAjaxSelectCrudOverlay } from '../../ajax-select-crud/src/DileAjaxSelectCrudOverlay.js';

/**
 * Field of the `select_ajax` filters with `searchable: true`, used inside `dile-crud-filters-form`.
 * It adds to `dile-ajax-select-crud-overlay` what a filter needs: it follows the changes of `value`
 * made from outside, can receive the text of its value and notifies when that text is known.
 * @internal
 */
export class DileCrudFilterSelectSearch extends DileAjaxSelectCrudOverlay {

  static get properties() {
    return {
      /** Text of `value`, when it is already known: it is not requested to the endpoint. */
      valueLabel: { type: String },
    };
  }

  constructor() {
    super();
    // Value that selectedText belongs to
    this._textValue = '';
    this._textUnknown = false;
    // Keeps the focus in the search field when an option is pressed, so the popup is not closed before the click
    this.addEventListener('mousedown', (e) => {
      if (this.select && e.composedPath().includes(this.select)) {
        e.preventDefault();
      }
    });
  }

  /** Text of the selected option, or an empty string when it is not known (yet). Same as in `dile-select-ajax-simple`. */
  get selectedLabel() {
    return this.value && !this._textUnknown ? this.selectedText ?? '' : '';
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    const value = String(this.value ?? '');
    if (!changedProperties.has('value') || value === this._textValue) {
      return;
    }
    if (value) {
      this.isSelected = true;
      // The initial value is resolved in firstUpdated()
      if (this.hasUpdated) {
        this.resolveSelectedText();
      }
    } else {
      this.clear();
      this._textValue = '';
      this._textUnknown = false;
    }
  }

  resolveSelectedText() {
    this._textValue = String(this.value);
    this._textUnknown = false;
    this.selectedText = this.valueLabel || '';
    if (!this.valueLabel) {
      super.resolveSelectedText();
    }
  }

  registerText(json) {
    super.registerText(json);
    if (!this.selectedText) {
      this.showUnknownText();
      return;
    }
    // Same event as dile-select-ajax-simple: the filters update the chip without reloading the list
    this.dispatchEvent(new CustomEvent('dile-select-ajax-data-loaded', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value,
        selectedLabel: this.selectedLabel,
      }
    }));
  }

  registerData(json) {
    super.registerData(json);
    this.announceStatus();
  }

  registerError(err) {
    super.registerError(err);
    if (this.isSelected && !this.selectedText) {
      this.showUnknownText();
    } else {
      this.announceStatus();
    }
  }

  // The API does not give the text of the value: the value itself is better than an empty field
  showUnknownText() {
    this._textUnknown = true;
    this.selectedText = String(this.value);
  }

  // The box with the error or the "no results" message is not a live region
  announceStatus() {
    this._liveAnnouncement = !this.isSelected && this.keyword && !this.data.length ? this.statusText : '';
  }

  // Without results there is nothing to open or navigate
  onSearchKeydown(e) {
    if (this.data.length || ['Escape', 'Tab'].includes(e.key)) {
      super.onSearchKeydown(e);
    }
  }

  selectOptionValue(value) {
    const hadFocus = !!this.shadowRoot.activeElement;
    super.selectOptionValue(value);
    this._textValue = String(value);
    this._textUnknown = false;
    if (hadFocus) {
      this.focusSelected();
    }
  }

  // The search field is replaced by the one with the selected option: the focus is not lost
  async focusSelected() {
    await this.updateComplete;
    const field = this.shadowRoot.getElementById('result');
    await field?.updateComplete;
    field?.focus();
  }
}
