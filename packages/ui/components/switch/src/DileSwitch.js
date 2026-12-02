import { html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileCheckbox } from '../../checkbox/src/DileCheckbox.js';
import { requiredIndicatorStyles } from '../../input/src/label-styles.js';

export class DileSwitch extends DileCheckbox {
    static styles = [
        requiredIndicatorStyles,
        css`
            :host {
                display: inline-block;
            }
            
            div {
              display: flex;
              flex-direction: var(--dile-switch-flex-direction, row);
              gap: var(--dile-switch-gap, 0.5rem);
              align-items: var(--dile-switch-align-items, center);
              justify-content: var(--dile-switch-justify-content, flex-start);  
            }
            section {
                width: 56px;
                height: 20px;
                border-radius: 10px;
                background-color: var(--dile-switch-bar-color, #ccc);
                display: flex;
                align-items: center;
                justify-content: flex-start;  
            }
            button {
                cursor: pointer;
                width: 24px;
                height: 24px;
                left: 0px;
                position: relative;
                border-radius: 50%;
                background-color: var(--dile-switch-off-state-color, #d52121);
                transition: all 0.2s linear;
                outline: none;
                border: none;
            }
            :host([checked]) button {
                left: 32px;
                background-color: var(--dile-switch-on-state-color, #2566e8);
            }
            button:focus {
              border: 3px solid var(--dile-switch-off-focus-color, #fdb423);
            }
            :host([checked]) button:focus {
              border: 3px solid var(--dile-switch-on-focus-color, #6fc);
            }
            :host([disabled]) {
              opacity: 0.5;
            }
        `
    ];

    static get properties() {
      return {
        useReactiveLabels: { type: Boolean },
        checkedLabel: { type: String },
        uncheckedLabel: { type: String },
      };
    }

    render() {
        return html`
            <div @click=${this.toggle}>
              <section>
                  <button
                    type="button"
                    role="switch"
                    aria-checked="${this.checked ? 'true' : 'false'}"
                    aria-disabled="${this.disabled ? 'true' : 'false'}"
                    aria-required="${ifDefined(this.required ? 'true' : undefined)}"
                    aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
                    aria-labelledby="${ifDefined(this._hasLabel ? `${this._id}-label` : undefined)}"
                    aria-describedby="${ifDefined(this.message ? `${this._id}-message` : undefined)}"
                    tabindex="${this.disabled ? '-1' : '0'}"
                  ></button>
              </section>
              ${this.useReactiveLabels
                ? this.reactiveLabelsTemplate
                : this.innerTemplate
              }
            </div>
            ${this.message
              ? html`<dile-input-message id="${this._id}-message" message="${this.message}" ?errored=${this.errored}></dile-input-message>`
              : ''
            }
        `;
    }

    /** True when there is a visible text to use as the accessible name of the switch */
    get _hasLabel() {
        return this.useReactiveLabels ? true : this._hasInner;
    }

    get reactiveLabelsTemplate() {
        return html`
          <label id="${this._id}-label" class="label field-label">
            ${this.checked
                ? this.checkedLabel
                : this.uncheckedLabel
            }
          </label>
        `
      }

    toggle() {
        if (this.disabled) {
          return;
        }
        if (this.hideErrorOnInput && this.errored) {
          this.message = '';
          this.errored = false;
        }
        this.checked = !this.checked;
        this.dispatchEvent(new CustomEvent('dile-switch-changed', { 
            bubbles: true,
            composed: true,
            detail: {
                checked: this.checked,
                name: this.name,
            }
        }));
    }

}
