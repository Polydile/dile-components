import { LitElement, html, css } from 'lit';
import '../icon-switch.js';

/**
 * Group of `dile-icon-switch` elements where only one is active at a time: when one is activated
 * the others are deactivated, and a click on the active one keeps it active (that event is
 * stopped, so it does not leave the group). The `dile-icon-switch-changed` events of the
 * switches bubble through the group.
 *
 * @slot - The `dile-icon-switch` elements, each one with a different `name`.
 */
export class DileIconSwitchGroup extends LitElement {
  static styles = [
    css`
      :host {
        display: inline-block;
      }
      .flex {
        display: flex;
        align-items: center;
      }
    `
  ];

  render() {
    return html`
    <div class="flex" @dile-icon-switch-changed=${this.processChanged}>
      <slot></slot>
    </div>
    `;
  }

  /**
   * Handles the `dile-icon-switch-changed` events of the switches.
   * @private
   */
  processChanged(e) {
    this.querySelectorAll('dile-icon-switch').forEach( element => {
      if(element.name != e.detail.name) {
        element.active = false;
      } else {
        if(element.active == false) {
          element.active = true;
          e.stopPropagation();
        }
      }
    });
  }
}

