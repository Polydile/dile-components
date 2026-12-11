import { LitElement, html, css } from 'lit';
import { DileSlideDown } from '../../../mixins/slide-down/index.js';
import '@dile/iconlib/material-icons/highlight-off.js';
import '@dile/iconlib/material-icons/info.js';
import '@dile/iconlib/material-icons/warning.js';
import { iconStyles } from '../../../lib/icons/icons.js';
import '@dile/iconlib/dile-iconlib.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Information box with an icon (info, warning or a custom one), an optional title and
 * an optional close button that hides the box with a slide up animation.
 *
 * @slot - Content of the message.
 * @cssprop [--dile-info-box-background-color=#ddd] - Background color of the box.
 * @cssprop [--dile-info-box-border-radius=0px] - Border radius of the box.
 * @cssprop [--dile-info-box-padding=1rem] - Padding of the box.
 * @cssprop [--dile-info-box-text-color=#303030] - Text color of the box.
 * @cssprop [--dile-icon-color=#888] - Color of the info / warning icon.
 * @cssprop --dile-info-box-icon-size - Size of the info / warning icon. Defaults to `36px` (`28px` between 400px and 500px of viewport width).
 * @cssprop [--dile-info-box-close-icon-color=#f33] - Color of the close icon.
 * @cssprop [--dile-info-box-title-margin-bottom=0.5rem] - Space below the title.
 * @cssprop [--dile-info-box-title-font-size=1.3rem] - Font size of the title.
 * @cssprop [--dile-info-box-title-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-info-box-title-text-color=inherit] - Color of the title.
 */
export class DileInfoBox  extends DileSlideDown(LitElement) {

  static get styles() {
    return [iconStyles, css`
      :host {
        display: block;
      }
      #box {
        transition: height 0.3s ease-in;
        overflow: hidden;
      }
      section {
        box-sizing: border-box;
        display: flex;
        align-items: flex-start;
        border-radius: var(--dile-info-box-border-radius, 0px);
        padding: var(--dile-info-box-padding, 1rem);
        background-color: var(--dile-info-box-background-color, #ddd);
        color: var(--dile-info-box-text-color, #303030);
      }
      .content {
        flex-grow: 1;
        display: flex;
        align-items: flex-start;
        flex-direction: column;
      }
      .info {
        display: flex;
        align-items: center;
        margin-bottom: 0.5rem;
        --dile-icon-size: var(--dile-info-box-icon-size, 36px);
      }
      main {
        flex-grow: 1;
      }
      .close {
        padding-top: 0.5rem;
        display: flex;
        align-items: flex-start;
        --dile-icon-color: var(--dile-info-box-close-icon-color, #f33);
      }
      button {
        background-color: transparent;
        border: none;
        cursor: pointer;
      }
      .title {
        margin-bottom: var(--dile-info-box-title-margin-bottom, 0.5rem);;
        font-size: var(--dile-info-box-title-font-size, 1.3rem);
        font-weight: var(--dile-info-box-title-font-weight, bold);
        color: var(--dile-info-box-title-text-color, inherit);
      }
      @media(min-width: 400px) {
        .content {
          flex-direction: row;
          align-items: center;
        }
        .info {
          margin: 0 1rem 0 0;
          --dile-icon-size: var(--dile-info-box-icon-size, 28px);
        }
        .close {
          padding-top: 0;
        }
      }
      @media(min-width: 500px) {
        .info {
          --dile-icon-size: var(--dile-info-box-icon-size, 36px);
        }
      }
    `];
  }

  static get properties() {
    return {
      /** Shows a close button that hides the box. */
      showCloseButton: { type: Boolean },
      /** Title shown above the content (it was `title` up to version 3). */
      heading: { type: String },
      /** Uses the warning icon instead of the info icon (when no custom `icon` is set). */
      isError: { type: Boolean},
      /**
       * Custom icon replacing the info / warning icon: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
    };
  }

  render() {
    return html`
      <div id="box">
        <section>
          <div class="content">
            <span class="info">${this.showIcon(this.isError, this.icon)}</span>
            <main>
              ${this.heading
                  ? html`<div class="title">${this.heading}</div>`
                  : ''
              }
              <slot></slot>
            </main>
          </div>
          ${this.showCloseButton 
            ? html`
              <div class="close">
                <button type="button" aria-label="${dileText(this, 'infoBox.close')}" @click="${this.close}"><dile-iconlib icon="material.highlight-off"></dile-iconlib></button>
              </div>` : ''}
        </section>
      </div>
    `;
  }

  /** Hides the box with a slide up animation. */
  close() {
    let elem = this.shadowRoot.getElementById('box');
    // Closed, the box has no height but it is still rendered: inert keeps the focus out of it.
    elem.inert = true;
    this.slideHide(elem);
  }

  /**
   * Returns the icon to render: `icon` when set, otherwise the warning or the info icon.
   * @protected
   * @param {boolean} isError - Whether to use the warning icon.
   * @param {string|import('lit').TemplateResult} [icon] - Custom icon: a `"family.name"` string or a template.
   */
  showIcon(isError, icon = null) {
    const shownIcon = icon || (isError ? 'material.warning' : 'material.info');
    return typeof shownIcon === 'string'
      ? html`<dile-iconlib icon="${shownIcon}"></dile-iconlib>`
      : shownIcon;
  }
}