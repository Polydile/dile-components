import { html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileCheckbox } from '../../checkbox/src/DileCheckbox.js';
import { requiredIndicatorStyles } from '../../input/src/label-styles.js';

/**
 * On / off switch, form-associated. It extends `dile-checkbox` (same `checked`, `value`,
 * `name`, `disabled`, `required`, `message` and `errored` API) with a sliding switch UI and,
 * optionally, a label that changes with the state.
 *
 * It dispatches `dile-switch-changed` instead of `dile-checkbox-changed` when the user toggles it.
 *
 * @fires dile-switch-changed - When the user toggles the switch. Bubbles and is composed. `detail`: `{ checked, name }`: the new `checked` state and the `name` of the switch.
 * @cssprop [--dile-switch-bar-color=#ccc] - Color of the central bar.
 * @cssprop [--dile-switch-off-state-color=#d52121] - Color of the knob when off.
 * @cssprop [--dile-switch-on-state-color=#2566e8] - Color of the knob when on.
 * @cssprop [--dile-switch-off-focus-color=#fdb423] - Focus border color of the knob when off.
 * @cssprop [--dile-switch-on-focus-color=#6fc] - Focus border color of the knob when on.
 * @cssprop [--dile-switch-flex-direction=row] - Flex direction between the switch and the label.
 * @cssprop [--dile-switch-gap=0.5rem] - Gap between the switch and the label.
 * @cssprop [--dile-switch-align-items=center] - Flex `align-items` between the switch and the label.
 * @cssprop [--dile-switch-justify-content=flex-start] - Flex `justify-content` between the switch and the label.
 * @omitinherited event dile-checkbox-changed
 * @omitinherited cssprop --dile-checkbox-*
 */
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
        /** When `true`, the label is `checkedLabel` or `uncheckedLabel`, depending on the state, instead of the slotted content. Attribute: `usereactivelabels`. */
        useReactiveLabels: { type: Boolean },
        /** Label shown when checked, with `useReactiveLabels`. Attribute: `checkedlabel`. */
        checkedLabel: { type: String },
        /** Label shown when unchecked, with `useReactiveLabels`. Attribute: `uncheckedlabel`. */
        uncheckedLabel: { type: String },
        /**
         * Accessible name of the switch, when no visible text says what it turns on or off: a switch
         * without label, or with `useReactiveLabels` and labels that only tell the state ("Yes" / "No").
         * With `useReactiveLabels` the current label becomes the description. Ignored when there is
         * slotted text, which already names the switch. Attribute `accessiblelabel`.
         */
        accessibleLabel: { type: String },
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
                    aria-label="${ifDefined(this._ariaLabel)}"
                    aria-labelledby="${ifDefined(this._hasLabel && !this._ariaLabel ? `${this._id}-label` : undefined)}"
                    aria-describedby="${ifDefined(this._describedBy)}"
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

    /** aria-label of the switch: accessibleLabel, unless the slotted text already names it */
    get _ariaLabel() {
        return this.accessibleLabel && (this.useReactiveLabels || !this._hasInner)
            ? this.accessibleLabel
            : undefined;
    }

    /** Ids of the description: the reactive label, when it is not the accessible name, and the message */
    get _describedBy() {
        const ids = [];
        if (this._ariaLabel && this.useReactiveLabels) {
            ids.push(`${this._id}-label`);
        }
        if (this.message) {
            ids.push(`${this._id}-message`);
        }
        return ids.length ? ids.join(' ') : undefined;
    }

    /** @private Template of the state-dependent label. */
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

    /** Toggles the switch (unless disabled) and dispatches `dile-switch-changed`, like a user click. */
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
