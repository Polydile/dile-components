import { html, css, LitElement } from "lit";

/**
 * Shows the time of an ISO 8601 date in the local time zone and locale of the user.
 */
export class DileLocalTime extends LitElement {
  static properties = {
    /** Date in ISO 8601 format (e.g. `"2025-07-19T14:30:00+02:00"`). Nothing is shown when empty. */
    isoDatetime: { 
      type: String
    },
    /** Shows the digits as `numeric` instead of `2-digit` (`4:05` instead of `04:05`). */
    withoutTwoDigit: {
      type: Boolean
    },
    /** Shows the seconds. */
    showSeconds: {
      type: Boolean
    },
    /** Uses the 12-hour format with AM / PM. */
    hour12: {
      type: Boolean
    },
    /** Shows the local time zone name. */
    showTimezone: {
      type: Boolean
    },
    /** With `showTimezone`, shows the long time zone name (`"Central European Summer Time"`) instead of the short one (`"GMT+2"`). */
    timeZoneLong: {
      type: Boolean
    }
  };

  constructor() {
    super();
    this.withoutTwoDigit = false;
    this.showSeconds = false;
    this.hour12 = false;
    this.showTimezone = false;
    this.timeZoneLong = false;
  }

  /**
   * Returns the `Intl.DateTimeFormat` options built from the properties.
   * @returns {Intl.DateTimeFormatOptions}
   */
  getFormatOptions() {
    const digitStyle = this.withoutTwoDigit ? 'numeric' : '2-digit';

    const options = {
      hour: digitStyle,
      minute: digitStyle,
      hour12: this.hour12,
    };

    if (this.showSeconds) {
      options.second = digitStyle;
    }

    if (this.showTimezone) {
      options.timeZoneName = this.timeZoneLong ? 'long' : 'short';
    }

    return options;
  }

  /**
   * Returns the formatted local time of `isoDatetime`, or `""` when it is empty.
   * @returns {string}
   */
  getLocalTime() {
    if (!this.isoDatetime) return '';
    const date = new Date(this.isoDatetime);
    return new Intl.DateTimeFormat(undefined, this.getFormatOptions()).format(date);
  }

  render() {
    return html`${this.getLocalTime()}`;
  }
}
