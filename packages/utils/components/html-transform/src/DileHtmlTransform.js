import { html, css, LitElement } from "lit";
import linkifyStr from 'linkify-string';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

const options = { defaultProtocol: 'https' };

/**
 * Renders a text transforming new lines into `<br>` tags and / or URLs and email addresses
 * into links (with Linkify).
 *
 * @cssprop [--dile-link-color=#3399ff] - Color of the links.
 */
export class DileHtmlTransform extends LitElement {
  
  static get styles() {
    return css`
        :host {
          display: inline;
        }
        a {
          color: var(--dile-link-color, #3399ff);
        }
      `
  }

  static get properties() {
    return {
      /** Converts new lines into `<br>` tags. */
      convertLines: { type: Boolean },
      /** Converts URLs and email addresses into links. */
      convertLinks: { type: Boolean },
      /** Text to transform. */
      text: { type: String },
      /** Set to `true` by the component after the first render: the text is rendered only then. Not meant to be set. */
      init: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.init = false;
    this.text = '';
    this.convertLines = false;
    this.convertLinks = false;
  }

  firstUpdated() {
    this.init = true;
  }

  render() {
    if (!this.init) {
      return '';
    }
    if (!this.convertLines && !this.convertLinks) {
      return this.text;
    }
    if (!this.convertLinks) {
      return html`${this.convertNewLines(this.text)}`;
    }
    return html`${unsafeHTML(linkifyStr(this.text, this.generateOptions(this.convertLines)))}`;
  }

  /** @private Returns the Linkify options. */
  generateOptions(convertLines) {
    let options = {
      nl2br: convertLines,
    };
    return options;
  }

  /** @private Converts the new lines of a string into `<br>` tags. */
  convertNewLines(str, convertLinks, convertEmails) {
    let breakStr = '(-..#_#..-)';
    str = str.replace(/(?:\r\n|\r|\n)/g, breakStr);
    let arrStr = str.split(breakStr);
    return arrStr.map( (element, index) => 
      html`
        ${element != '' 
          ? html`${element}${index < arrStr.length - 1 ? html`<br>` : ''}`
          : ''
        }
      `);
  }
}
