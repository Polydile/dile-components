import { LitElement, html, css } from 'lit';

export class DileAccordion extends LitElement {

  static styles = [
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--dile-accordion-gap, .5rem);
      }
    `
  ];

  connectedCallback(){
    super.connectedCallback();
    this.addEventListener('accordion-item-opened', (e) => {
      const openedItem = e.detail.item;
      this.closeOtherItems(openedItem);
    })
  }

  /**
   * Called by an item that wants to open because of `dile-reveal`. Only the first item of a
   * batch of reveals (the ones dispatched in the same task, like showErrors()) gets it, so the
   * accordion opens the item of the first errored field.
   * @returns {boolean}
   */
  claimReveal(item) {
    if (this._revealClaimed) {
      return this._revealClaimed === item;
    }
    this._revealClaimed = item;
    setTimeout(() => {
      this._revealClaimed = null;
    });
    return true;
  }

  closeOtherItems(openedItem) {
    const items = this.getElementsByTagName('dile-accordion-item');

    for (const item of items) {
      if (item !== openedItem) {
        item.opened = false;
      }
    }
  }

  render() {
    return html`
      <div role="region" aria-label="Accordion">
        <slot></slot>
      </div>
    `;
  }

}
