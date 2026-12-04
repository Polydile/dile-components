/**
 * Mixin for the spinner components: adds the `active` property that shows or hides the spinner.
 */
export const DileSpinnerMixin = (SuperClass) =>
  class extends SuperClass {
    static get properties() {
      return {
        /** Shows the spinner. When `false`, nothing is displayed. */
        active: { type: Boolean },
      };
    }

    constructor() {
      super();
      this.active = false;
    }
  };
