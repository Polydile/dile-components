import { html, css, LitElement } from "lit";

/**
 * Navigation bar with three areas: a menu, a title and actions. The menu can be placed on the left or on the right.
 *
 * @slot menu - Menu area, usually a hamburger menu.
 * @slot title - Title area. It takes the remaining space and hides its overflow.
 * @slot actions - Actions area, at the end of the bar.
 * @cssprop --dile-nav-color - Text color. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-nav-background-color - Background color. Defaults to `--dile-primary-color`, then `#2962FF`.
 * @cssprop --dile-on-primary-color - Text color fallback. Defaults to `#fff`.
 * @cssprop --dile-primary-color - Background color fallback. Defaults to `#2962FF`.
 * @cssprop [--dile-nav-align-items=center] - `align-items` of the grid.
 * @cssprop [--dile-nav-column-gap=1rem] - Gap between the areas.
 * @cssprop [--dile-nav-padding-y=0.8rem] - Vertical padding.
 * @cssprop [--dile-nav-padding-x=0.6rem] - Horizontal padding.
 * @cssprop [--dile-nav-menu-margin=0] - Margin of the menu area.
 * @cssprop [--dile-nav-title-margin=0] - Margin of the title area.
 * @cssprop [--dile-nav-title-overflow=hidden] - Overflow of the title area.
 * @cssprop [--dile-nav-actions-margin=0] - Margin of the actions area.
 */
export class DileNav extends LitElement {
  static get styles() {
    return css`
        :host {
          display: grid;
          grid-template-columns: auto 1fr auto;
          color: var(--dile-nav-color, var(--dile-on-primary-color, #fff));
          background-color: var(--dile-nav-background-color, var(--dile-primary-color, #2962FF));
          align-items: var(--dile-nav-align-items, center);
          column-gap: var(--dile-nav-column-gap, 1rem);
          padding: var(--dile-nav-padding-y, 0.8rem) var(--dile-nav-padding-x, 0.6rem);
        }
        
        :host([menu="right"]) {
          grid-template-columns: 1fr auto auto;
        }

        :host([menu="right"]) .menu {
          grid-row-start: 1;
          grid-row-end: 2;
          grid-column-start: 3;
          grid-column-end: 4;
        }

        :host([menu="right"]) .title {
          grid-row-start: 1;
          grid-row-end: 2;
          grid-column-start: 1;
          grid-column-end: 2;
        }

        :host([menu="right"]) .actions {
          grid-row-start: 1;
          grid-row-end: 2;
          grid-column-start: 2;
          grid-column-end: 3;
        }

        .menu {
          margin: var(--dile-nav-menu-margin, 0);
        }

        .title {
          overflow: var(--dile-nav-title-overflow, hidden);
          min-width: 0;
          margin: var(--dile-nav-title-margin, 0);
        }

        .actions {
          margin: var(--dile-nav-actions-margin, 0);
        }
      `
  }
  static get properties() {
    return {
      /** Position of the menu area: `"left"` or `"right"` (the title goes first and the menu last). */
      menu: {
        type: String,
        reflect: true
      },
    };
  }

  constructor() {
    super();
    this.menu = "left"
  }

  render() {
    return html`
      <div class="menu"><slot name="menu"></slot></div>
      <div class="title"><slot name="title"></slot></div>
      <div class="actions"><slot name="actions"></slot></div>
    `;
  }

}
