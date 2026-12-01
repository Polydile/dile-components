import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/input/input-mask.js';
import { DileFormValidation } from '../index.js';
import './banking.js';

class IbanForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = {
    iban: 'iban:sepa',
  };

  render() {
    return html`
      <dile-input-mask
        name="iban"
        label="IBAN"
        mask="AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX"
        minChars="15"
        lazySeparators
        required
      ></dile-input-mask>
    `;
  }
}
if (!customElements.get('iban-rules-test-form')) {
  customElements.define('iban-rules-test-form', IbanForm);
}

describe('iban rule with dile-input-mask (browser)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function formWith(iban) {
    document.body.innerHTML = '<iban-rules-test-form language="en"></iban-rules-test-form>';
    const form = document.body.querySelector('iban-rules-test-form');
    await form.updateComplete;
    form.setData({ iban });
    await form.updateComplete;
    return form;
  }

  it('accepts IBANs shorter than the mask', async () => {
    for (const iban of ['ES9121000418450200051332', 'DE89370400440532013000']) {
      expect(await (await formWith(iban)).validate()).toEqual({ valid: true, errors: {} });
    }
  });

  it('the mask checks the length, then the rule checks the IBAN', async () => {
    expect((await (await formWith('ES91')).validate()).errors.iban).toContain('Invalid format');
    expect((await (await formWith('ES9121000418450200051333')).validate()).errors.iban).toBe(
      'The IBAN is not valid: the check digits do not match.',
    );
    expect((await (await formWith('BR1800000000141455123924100C2')).validate()).errors.iban).toBe(
      'The IBAN must belong to a country of the SEPA area.',
    );
  });
});
