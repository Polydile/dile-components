import { LitElement, html, css } from 'lit';

/**
 * Container of `dile-accordion-item` elements that keeps only one item opened at a time:
 * when an item opens, the accordion closes the others.
 *
 * @slot - Default slot: the `dile-accordion-item` elements.
 * @cssprop --dile-accordion-gap - Extra space between the items, added to their margins. Not set by default: only the margins of the items separate them.
 */
export class DileAccordion extends LitElement {

  static styles = [
    css`
      :host {
        display: flex;
        flex-direction: column;
      }
      /* Only when the property is set: a flex layout does not collapse the margins of the items,
         so using it always would change the separation of the accordions that do not set it. */
      @container style(--dile-accordion-gap) {
        .region {
          display: flex;
          flex-direction: column;
          gap: var(--dile-accordion-gap);
        }
      }
    `
  ];

  connectedCallback(){
    super.connectedCallback();
    this.addEventListener('dile-accordion-item-opened', (e) => {
      const openedItem = e.detail.item;
      this.closeOtherItems(openedItem);
    })
  }

  /**
   * Called by an item that wants to open because of `dile-reveal`. Only the first item of a
   * batch of reveals (the ones dispatched in the same task, like showErrors()) gets it, so the
   * accordion opens the item of the first errored field.
   * @param {HTMLElement} item - The `dile-accordion-item` that wants to open.
   * @returns {boolean} `true` when the item may open.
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

  /**
   * Closes every `dile-accordion-item` of the accordion except the given one.
   * @param {HTMLElement} openedItem - The item that stays opened.
   */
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
      <div class="region" role="region" aria-label="Accordion">
        <slot></slot>
      </div>
    `;
  }

}
