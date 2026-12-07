import { html, css, LitElement } from "lit";
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/lucide-icons/timer.js';
import { resolveLanguageCode } from '@dile/ui/lib/language/language.js';

/**
 * Shows a duration given in seconds in a human readable way, compact (`"1h 20m"`) or extended
 * (`"1 hour and 20 minutes"`), in English or Spanish, with an optional icon. At most the two
 * largest non-zero units are shown.
 *
 * @cssprop [--dile-time-duration-gap=0.25rem] - Gap between the icon and the text.
 * @cssprop [--dile-time-duration-font-size=0.875rem] - Font size of the text.
 * @cssprop --dile-time-duration-color - Color of the text. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-time-duration-font-weight=normal] - Font weight of the text.
 * @cssprop [--dile-time-duration-font-family=inherit] - Font family of the text.
 * @cssprop [--dile-time-duration-letter-spacing=0] - Letter spacing of the text.
 * @cssprop [--dile-time-duration-icon-size=20px] - Size of the icon.
 * @cssprop --dile-time-duration-icon-color - Color of the icon. Defaults to `--dile-primary-color`, then `#888`.
 * @cssprop [--dile-on-background-color=#303030] - Theme color used as the fallback text color.
 * @cssprop [--dile-primary-color=#888] - Theme color used as the fallback icon color.
 */
export class DileTimeDuration extends LitElement {
  static properties = {
    /** Duration, in seconds. Negative or invalid values show nothing. */
    seconds: { 
      type: Number
    },
    /** Smallest unit shown: `"seconds"`, `"minutes"`, `"hours"` or `"days"`. */
    precision: {
      type: String
    },
    /** Shows the extended format (`"1 hour and 20 minutes"`) instead of the compact one (`"1h 20m"`). */
    extended: {
      type: Boolean
    },
    /** Language of the texts: `"en"` or `"es"`. When not set, it is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. */
    language: {
      type: String
    },
    /** Icon in the dile-iconlib `"family.name"` format. Only `lucide.timer` is imported by the component: import the file of any other icon. Empty to hide the icon. */
    icon: {
      type: String
    }
  };

  constructor() {
    super();
    this.seconds = 0;
    this.precision = "seconds"; // seconds, minutes, hours, days
    this.extended = false;
    this.icon = "lucide.timer";
  }

  /**
   * Two-letter code of the language used: `language` when it is set; otherwise the closest `lang`
   * attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.
   * @returns {string}
   */
  get resolvedLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  static get styles() {
    return css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: var(--dile-time-duration-gap, 0.25rem);
        font-size: var(--dile-time-duration-font-size, 0.875rem);
        color: var(--dile-time-duration-color, var(--dile-on-background-color, #303030));
      }

      .icon {
        display: flex;
        align-items: center;
        --dile-icon-color: var(--dile-time-duration-icon-color, var(--dile-primary-color, #888));
        --dile-icon-size: var(--dile-time-duration-icon-size, 20px);
      }

      .time-text {
        display: inline;
        font-weight: var(--dile-time-duration-font-weight, normal);
        font-family: var(--dile-time-duration-font-family, inherit);
        letter-spacing: var(--dile-time-duration-letter-spacing, 0);
      }
    `;
  }

  #getTranslations() {
    const translations = {
      en: {
        day: { singular: 'day', plural: 'days' },
        hour: { singular: 'hour', plural: 'hours' },
        minute: { singular: 'minute', plural: 'minutes' },
        second: { singular: 'second', plural: 'seconds' },
        and: 'and'
      },
      es: {
        day: { singular: 'día', plural: 'días' },
        hour: { singular: 'hora', plural: 'horas' },
        minute: { singular: 'minuto', plural: 'minutos' },
        second: { singular: 'segundo', plural: 'segundos' },
        and: 'y'
      }
    };
    return translations[this.resolvedLanguage] || translations.en;
  }

  #getUnitLabel(unit, value) {
    const t = this.#getTranslations();
    const labels = {
      day: t.day,
      hour: t.hour,
      minute: t.minute,
      second: t.second
    };
    const label = labels[unit];
    return value === 1 ? label.singular : label.plural;
  }

  #formatTime() {
    if (!Number.isFinite(this.seconds) || this.seconds < 0) {
      return '';
    }

    const units = [
      { name: 'day', seconds: 86400 },
      { name: 'hour', seconds: 3600 },
      { name: 'minute', seconds: 60 },
      { name: 'second', seconds: 1 }
    ];

    const precisionLevels = {
      days: ['day'],
      hours: ['day', 'hour'],
      minutes: ['day', 'hour', 'minute'],
      seconds: ['day', 'hour', 'minute', 'second']
    };

    const allowedUnits = precisionLevels[this.precision] || precisionLevels.minutes;
    const parts = [];
    let remaining = Math.floor(this.seconds);

    for (const unit of units) {
      if (!allowedUnits.includes(unit.name)) continue;

      const value = Math.floor(remaining / unit.seconds);
      if (value > 0) {
        parts.push({ name: unit.name, value });
        remaining -= value * unit.seconds;
      }
    }

    // If everything is 0, show 0 of the smallest allowed unit
    if (parts.length === 0) {
      const smallestUnit = allowedUnits[allowedUnits.length - 1];
      parts.push({ name: smallestUnit, value: 0 });
    }

    // Keep only two parts
    const displayParts = parts.slice(0, 2);

    if (this.extended) {
      return this.#formatExtended(displayParts);
    } else {
      return this.#formatCompact(displayParts);
    }
  }

  #formatCompact(parts) {
    const unitAbbreviations = {
      en: { day: 'd', hour: 'h', minute: 'm', second: 's' },
      es: { day: 'd', hour: 'h', minute: 'm', second: 's' }
    };
    const abbr = unitAbbreviations[this.resolvedLanguage] || unitAbbreviations.en;
    
    return parts
      .map(part => `${part.value}${abbr[part.name]}`)
      .join(' ');
  }

  #formatExtended(parts) {
    const t = this.#getTranslations();
    const formattedParts = parts.map(part => 
      `${part.value} ${this.#getUnitLabel(part.name, part.value)}`
    );
    
    if (formattedParts.length === 1) {
      return formattedParts[0];
    }
    
    return formattedParts.join(` ${t.and} `);
  }

  render() {
    const formattedTime = this.#formatTime();
    
    return html`
      ${this.icon ? html`
        <div class="icon">
          <dile-iconlib icon="${this.icon}"></dile-iconlib>
        </div>
      ` : ''}
      <span class="time-text">${formattedTime}</span>
    `;
  }
}
