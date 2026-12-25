import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './input-mask.js';

describe('dile-input-mask', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInputMask(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    return el;
  }

  it('renders a native text input', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA00 0000 0000 0000 0000"></dile-input-mask>');
    expect(el.shadowRoot.querySelector('input')).toBeTruthy();
  });

  it('masks input with letters and digits', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA00 0000 0000 0000 0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    const chars = ['E', 'S', '9', '1', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0'];
    chars.forEach((char) => {
      const keydownEvent = new KeyboardEvent('keydown', {
        key: char,
        bubbles: true,
        cancelable: true,
      });
      input.dispatchEvent(keydownEvent);
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    expect(el.maskedValue).toBe('ES91 0000 0000 0000 0000');
  });

  it('validates invalid format on blur', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA00 0000 0000 0000 0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // Try to start with a digit instead of a letter
    input.value = '91ES0000000000000000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    input.dispatchEvent(new Event('blur', { bubbles: true }));
    await el.updateComplete;

    expect(el.errored).toBe(true);
    expect(el.message).toContain('expected a letter');
  });

  it('supports multiple languages for error messages', async () => {
    // English (default)
    const elEn = await renderInputMask('<dile-input-mask name="iban" mask="AA00" language="en"></dile-input-mask>');
    const inputEn = elEn.shadowRoot.querySelector('input');
    inputEn.value = '9100';
    inputEn.dispatchEvent(new Event('input', { bubbles: true }));
    await elEn.updateComplete;
    inputEn.dispatchEvent(new Event('blur', { bubbles: true }));
    await elEn.updateComplete;

    expect(elEn.message).toContain('expected a letter');

    // Spanish
    const elEs = await renderInputMask('<dile-input-mask name="iban" mask="AA00" language="es"></dile-input-mask>');
    const inputEs = elEs.shadowRoot.querySelector('input');
    inputEs.value = '9100';
    inputEs.dispatchEvent(new Event('input', { bubbles: true }));
    await elEs.updateComplete;
    inputEs.dispatchEvent(new Event('blur', { bubbles: true }));
    await elEs.updateComplete;

    expect(elEs.message).toContain('se esperaba una letra');

    // French
    const elFr = await renderInputMask('<dile-input-mask name="iban" mask="AA00" language="fr"></dile-input-mask>');
    const inputFr = elFr.shadowRoot.querySelector('input');
    inputFr.value = '9100';
    inputFr.dispatchEvent(new Event('input', { bubbles: true }));
    await elFr.updateComplete;
    inputFr.dispatchEvent(new Event('blur', { bubbles: true }));
    await elFr.updateComplete;

    expect(elFr.message).toContain('lettre attendue');
  });

  it('allows selecting and replacing characters', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA00 0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // First, enter some initial value
    const initialChars = ['E', 'S', '9', '1', '0', '0', '0', '0'];
    initialChars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });
    await el.updateComplete;

    expect(el.maskedValue).toBe('ES91 0000');

    // Now simulate selecting characters at positions 3-5 (the "91") and replacing with "AB"
    // In the masked value "ES91 0000", positions 3-5 contain "91"
    input.value = 'ESAB 0000';
    input.setSelectionRange(5, 5); // Cursor after the replacement
    const inputEvent = new Event('input', { bubbles: true });
    input.dispatchEvent(inputEvent);
    await el.updateComplete;

    // Should have replaced with AB and maintained format
    expect(el.value).toContain('ESAB');
    expect(el.maskedValue).toBe('ESAB 0000');
  });

  it('does not show error while typing incomplete input', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA00 0000 0000 0000 0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // User starts typing correctly
    input.value = 'ES91';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;

    expect(el.errored).toBeFalsy();
  });

  it('transforms to uppercase when pattern uses A', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="AA00 AA"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // User types lowercase, should transform to uppercase
    const chars = ['e', 's', '9', '1', 'a', 'b'];
    chars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    expect(el.maskedValue).toBe('ES91 AB');
    expect(el.value).toBe('ES91AB');
  });

  it('transforms to lowercase when pattern uses a', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="aa00 aa"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // User types uppercase, should transform to lowercase
    const chars = ['E', 'S', '9', '1', 'A', 'B'];
    chars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    expect(el.maskedValue).toBe('es91 ab');
    expect(el.value).toBe('es91ab');
  });

  it('handles mixed case transformation', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="AA-aa-00"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // User types: first two should be uppercase, next two lowercase, then digits
    const chars = ['a', 'b', 'c', 'd', '1', '2'];
    chars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    expect(el.maskedValue).toBe('AB-cd-12');
    expect(el.value).toBe('ABcd12');
  });

  it('supports X pattern for alphanumeric uppercase', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="XX-0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // X accepts both letters and digits
    const chars = ['a', 'B', '1', '2', '3', '4'];
    chars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    // Letters should be uppercase, digits unchanged
    expect(el.maskedValue).toBe('AB-1234');
    expect(el.value).toBe('AB1234');
  });

  it('supports x pattern for alphanumeric lowercase', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="xx-0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // x accepts both letters and digits
    const chars = ['A', 'b', '1', '2', '3', '4'];
    chars.forEach((char) => {
      input.value += char;
      const inputEvent = new Event('input', { bubbles: true });
      input.dispatchEvent(inputEvent);
    });

    await el.updateComplete;

    // Letters should be lowercase, digits unchanged
    expect(el.maskedValue).toBe('ab-1234');
    expect(el.value).toBe('ab1234');
  });

  it('applies lazy separators only when next block is filled', async () => {
    const el = await renderInputMask('<dile-input-mask name="iban" mask="AA-XXXX-0000" lazySeparators></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // Type 'ES' - should show 'ES' without trailing separator
    input.value = 'ES';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES');

    // Type 'ESW' - should show 'ES-W' (separator added when next block starts)
    input.value = 'ESW';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-W');

    // Type 'ESWSWQ' - should show 'ES-WSWQ'
    input.value = 'ESWSWQ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-WSWQ');

    // Type 'ESWSWQ0' - should show 'ES-WSWQ-0' (separator added when digits block starts)
    input.value = 'ESWSWQ0';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-WSWQ-0');

    // Type complete 'ESWSWQ0000' - should show 'ES-WSWQ-0000'
    input.value = 'ESWSWQ0000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-WSWQ-0000');
  });

  it('uses normal separators by default (lazySeparators=false)', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="AA-XXXX-0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // Type 'ES' - should show 'ES-' (separator added immediately)
    input.value = 'ES';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-');

    // Type 'ESWSWQ0000' - separators already included
    input.value = 'ESWSWQ0000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-WSWQ-0000');
  });

  it('supports lazySeparators property', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="AA-XXXX-0000" lazySeparators></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // Type 'ES' - should show 'ES' without separator (lazy behavior)
    input.value = 'ES';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES');

    // Type 'ESW' - should show 'ES-W' (separator added when next block starts)
    input.value = 'ESW';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-W');
  });

  it('can toggle lazySeparators property dynamically', async () => {
    const el = await renderInputMask('<dile-input-mask name="test" mask="AA-XXXX-0000"></dile-input-mask>');
    const input = el.shadowRoot.querySelector('input');

    // Initially with normal separators
    input.value = 'ES';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES-');

    // Toggle to lazy separators
    el.lazySeparators = true;
    await el.updateComplete;
    input.value = 'ES';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.maskedValue).toBe('ES');
  });

  it('keeps filtering keys and validating on blur after being moved in the DOM', async () => {
    const el = await renderInputMask('<dile-input-mask mask="AA-99"></dile-input-mask>');
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.appendChild(el);
    await el.updateComplete;

    const input = el.shadowRoot.querySelector('input');
    const event = new KeyboardEvent('keydown', { key: '#', cancelable: true, bubbles: true, composed: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('accepts null values', async () => {
    const el = await renderInputMask('<dile-input-mask mask="AA-99" value="AB12"></dile-input-mask>');
    el.value = null;
    await el.updateComplete;
    expect(el.maskedValue).toBe('');
  });
});

describe('dile-input-mask with a mask of digits', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes) {
    document.body.innerHTML = `<dile-input-mask name="phone" ${attributes}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    return el;
  }

  it('does not accept letters from the keyboard', async () => {
    const el = await render('mask="00 000-00" lazySeparators');
    el.focus();
    await userEvent.keyboard('1a2b3');
    expect(el.value).toBe('123');
    expect(el.maskedValue).toBe('12 3');
  });

  it('removes the letters of the pasted text and keeps the cursor after it', async () => {
    const el = await render('mask="00 000-00" lazySeparators');
    const input = el.shadowRoot.querySelector('input');
    input.value = 'ab12cd34';
    input.setSelectionRange(6, 6);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe('1234');
    expect(input.value).toBe('12 34');
    expect(input.selectionStart).toBe(3);
  });

  it('is an error when the value set from code has letters', async () => {
    const el = await render('mask="0000" value="12AB" language="en"');
    expect(el.getValidationError()).toContain('expected a digit');
  });

  it('accepts incomplete values with minChars="1", like dile-input-number-mask', async () => {
    expect((await render('mask="00 000-00" value="123"')).getValidationError()).not.toBe('');
    expect((await render('mask="00 000-00" value="123" minChars="1"')).getValidationError()).toBe('');
  });

  it('only blocks the keys that type characters once the mask is full', async () => {
    const el = await render('mask="00" value="12"');
    const isBlocked = (key) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true, composed: true });
      el.shadowRoot.querySelector('input').dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(isBlocked('3')).toBe(true);
    for (const key of ['Escape', 'F5', 'PageDown', 'Backspace', 'Tab']) {
      expect(isBlocked(key), key).toBe(false);
    }
  });
});

describe('dile-input-mask deleting separators', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes) {
    document.body.innerHTML = `<dile-input-mask name="code" ${attributes}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    el.focus();
    return { el, input: el.shadowRoot.querySelector('input') };
  }

  it('Backspace deletes the whole value, through the separators', async () => {
    for (const attributes of ['mask="AA--00 AA"', 'mask="AA--00 AA" lazySeparators']) {
      const { el, input } = await render(attributes);
      await userEvent.keyboard('ab12c');
      expect(input.value).toBe('AB--12 C');

      const values = [];
      for (let i = 0; i < 5; i++) {
        await userEvent.keyboard('{Backspace}');
        values.push(el.value);
      }
      expect(values).toEqual(['AB12', 'AB1', 'AB', 'A', '']);
      expect(input.value).toBe('');
    }
  });

  it('Backspace after a separator in the middle deletes the character before it', async () => {
    const { el, input } = await render('mask="AA-0000" value="AB1234" lazySeparators');
    input.setSelectionRange(3, 3);
    await userEvent.keyboard('{Backspace}');
    expect(el.value).toBe('A1234');
    expect(input.selectionStart).toBe(1);
  });

  it('Delete before a separator moves over it, and then deletes the next character', async () => {
    const { el, input } = await render('mask="00-0000" value="123456"');
    input.setSelectionRange(2, 2);
    await userEvent.keyboard('{Delete}');
    expect(el.value).toBe('123456');
    expect(input.selectionStart).toBe(3);
    await userEvent.keyboard('{Delete}');
    expect(el.value).toBe('12456');
  });

  it('keeps the value when there is nothing before the separator', async () => {
    const { el, input } = await render('mask="(000) 000" value="123456"');
    input.setSelectionRange(1, 1);
    await userEvent.keyboard('{Backspace}');
    expect(el.value).toBe('123456');
    expect(input.value).toBe('(123) 456');
  });
});

describe('dile-input-mask with letters or digits in the fixed text', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes) {
    document.body.innerHTML = `<dile-input-mask name="phone" ${attributes}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    el.focus();
    const input = el.shadowRoot.querySelector('input');
    input.setSelectionRange(input.value.length, input.value.length);
    return { el, input };
  }

  // Replaces the selection like a paste: one edit with the whole text
  const insertText = (text) => document.execCommand('insertText', false, text);

  it('keeps the fixed digits out of the value while typing', async () => {
    for (const attributes of ['mask="+34 000 000"', 'mask="+34 000 000" lazySeparators']) {
      const { el, input } = await render(attributes);
      await userEvent.keyboard('612345');
      expect(el.value).toBe('612345');
      expect(input.value).toBe('+34 612 345');
    }
  });

  it('accepts a value that starts like the prefix', async () => {
    for (const attributes of ['mask="34 000 000"', 'mask="34 000 000" lazySeparators']) {
      const { el, input } = await render(attributes);
      await userEvent.keyboard('343434');
      expect(el.value).toBe('343434');
      expect(input.value).toBe('34 343 434');
    }
  });

  it('Backspace deletes the value and leaves the prefix', async () => {
    const { el, input } = await render('mask="+34 000 000" value="6123"');
    const values = [];
    for (let i = 0; i < 5; i++) {
      await userEvent.keyboard('{Backspace}');
      values.push(el.value);
    }
    expect(values).toEqual(['612', '61', '6', '', '']);
    expect(input.value).toBe('+34 ');
  });

  it('edits in the middle of the value', async () => {
    const { el, input } = await render('mask="+34 000 000" value="61245"');
    input.setSelectionRange(7, 7);
    await userEvent.keyboard('3');
    expect(el.value).toBe('612345');
    expect(input.selectionStart).toBe(9);

    input.setSelectionRange(5, 5);
    await userEvent.keyboard('{Delete}');
    expect(el.value).toBe('62345');
    expect(input.selectionStart).toBe(5);

    input.setSelectionRange(0, 0);
    await userEvent.keyboard('9');
    expect(el.value).toBe('962345');
    expect(input.selectionStart).toBe(5);
  });

  it('replaces the selected text, also with a digit of the prefix', async () => {
    const { el, input } = await render('mask="34 000" value="612"');
    input.select();
    await userEvent.keyboard('3');
    expect(el.value).toBe('3');
    expect(input.value).toBe('34 3');

    input.select();
    await userEvent.keyboard('{Delete}');
    expect(el.value).toBe('');
  });

  it('accepts a pasted text with the prefix or without it', async () => {
    const texts = ['612345678', '612 345 678', '+34 612 345 678', ' +34612345678', '34612345678', '34 612-345-678'];
    for (const attributes of ['mask="+34 000 000 000"', 'mask="+34 000 000 000" lazySeparators']) {
      for (const text of texts) {
        const { el, input } = await render(attributes);
        insertText(text);
        expect(el.value, text).toBe('612345678');
        expect(input.value, text).toBe('+34 612 345 678');

        input.select();
        insertText(text);
        expect(el.value, `${text} over the previous value`).toBe('612345678');
      }
    }
  });

  it('keeps the pasted digits that are like the prefix when they fit in the mask', async () => {
    const { el } = await render('mask="+34 000 000 000"');
    insertText('345678901');
    expect(el.value).toBe('345678901');
  });

  it('supports fixed letters in the middle and at the end of the mask', async () => {
    const { el, input } = await render('mask="XX REF XX kg"');
    await userEvent.keyboard('refe');
    expect(el.value).toBe('REFE');
    expect(input.value).toBe('RE REF FE kg');

    await userEvent.keyboard('{Backspace}');
    expect(el.value).toBe('REF');

    input.select();
    insertText('AB ref CD kg');
    expect(el.value).toBe('ABCD');
  });

  it('a backslash makes the next character fixed text', async () => {
    const phone = await render('mask="+3\\0 000" language="en"');
    await userEvent.keyboard('301');
    expect(phone.el.value).toBe('301');
    expect(phone.input.value).toBe('+30 301');
    expect(phone.el.getValidationError()).toBe('');

    const extension = await render('mask="E\\xt\\\\000" language="en"');
    await userEvent.keyboard('12');
    expect(extension.input.value).toBe('Ext\\12');
    expect(extension.el.getValidationError()).toBe('Invalid format. Expected: 3 digits.');
  });
});

describe('dile-input-mask getValidationError', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(value) {
    document.body.innerHTML = `<dile-input-mask name="code" mask="AA00"${value === undefined ? '' : ` value="${value}"`}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    return el;
  }

  it('is valid when empty or complete', async () => {
    expect((await render()).getValidationError()).toBe('');
    expect((await render('AB12')).getValidationError()).toBe('');
  });

  it('returns an error for an incomplete value without changing the component state', async () => {
    const el = await render('AB1');
    expect(el.getValidationError()).toContain('Invalid format');
    expect(el.errored).toBeFalsy();
  });
});

describe('dile-input-mask minChars', () => {
  const IBAN_MASK = 'AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX';

  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderIban(attributes, value) {
    document.body.innerHTML = `<dile-input-mask name="iban" mask="${IBAN_MASK}" ${attributes}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    el.value = value;
    await el.updateComplete;
    return el;
  }

  it('without minChars, a value shorter than the mask is incomplete', async () => {
    const el = await renderIban('language="en"', 'ES9121000418450200051332');
    expect(el.getValidationError()).toBe(
      'Invalid format. Expected: 2 letters, 2 digits and 27 letters or digits.',
    );
  });

  it('accepts values between minChars and the length of the mask', async () => {
    for (const iban of ['ES9121000418450200051332', 'DE89370400440532013000', 'MT84MALT011000012345MTLCAST001S']) {
      const el = await renderIban('minChars="15"', iban);
      expect(el.getValidationError()).toBe('');
    }
  });

  it('describes the range of characters when the value is too short', async () => {
    const el = await renderIban('minChars="15" language="es"', 'ES9121');
    expect(el.getValidationError()).toBe(
      'Formato no válido. Se espera: 2 letras, 2 dígitos y 27 letras o dígitos (de 15 a 31 caracteres).',
    );
  });

  it('clears the error on blur when the value reaches minChars', async () => {
    const el = await renderIban('minChars="15"', 'ES9121');
    // The error of an incomplete value is shown by the form
    el.errored = true;
    el.message = el.getValidationError();
    el.value = 'ES9121000418450200051332';
    await el.updateComplete;
    el.shadowRoot.querySelector('input').dispatchEvent(new Event('blur', { bubbles: true }));
    await el.updateComplete;
    expect(el.errored).toBeFalsy();
  });
});

describe('dile-input-mask messages', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCode(attributes = '') {
    document.body.innerHTML = `<dile-input-mask name="code" mask="AA00" language="en" ${attributes}></dile-input-mask>`;
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;
    return el;
  }

  async function type(el, text) {
    const input = el.shadowRoot.querySelector('input');
    input.value = text;
    input.setSelectionRange(text.length, text.length);
    input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    await el.updateComplete;
  }

  async function blur(el) {
    el.shadowRoot.querySelector('input').dispatchEvent(new Event('blur'));
    await el.updateComplete;
  }

  it('keeps the help text on blur with a valid value', async () => {
    const el = await renderCode('message="2 letters and 2 digits"');
    await type(el, 'AB12');
    await blur(el);
    expect(el.errored).toBeFalsy();
    expect(el.message).toBe('2 letters and 2 digits');
  });

  it('shows the help text again when the mask error is fixed', async () => {
    const el = await renderCode('message="2 letters and 2 digits"');
    await type(el, '9B12');
    await blur(el);
    expect(el.errored).toBe(true);
    expect(el.message).toContain('expected a letter');

    await type(el, 'AB12');
    await blur(el);
    expect(el.errored).toBe(false);
    expect(el.message).toBe('2 letters and 2 digits');
  });

  it('shows the help text again when hideErrorOnInput clears the error', async () => {
    const el = await renderCode('hideErrorOnInput message="2 letters and 2 digits"');
    await type(el, '9B12');
    await blur(el);
    await type(el, '9B1');
    expect(el.errored).toBe(false);
    expect(el.message).toBe('2 letters and 2 digits');
  });

  it('keeps on blur an error set from outside', async () => {
    const el = await renderCode('value="AB12"');
    el.errored = true;
    el.message = 'This code already exists';
    await el.updateComplete;
    await blur(el);
    expect(el.errored).toBe(true);
    expect(el.message).toBe('This code already exists');

    el.clearError();
    expect(el.errored).toBe(false);
    expect(el.message).toBe('');
  });

  it('uses the messages of the form and validationMessages by reason', async () => {
    document.body.innerHTML = '<dile-input-mask name="code" mask="AA00" value="AB1"></dile-input-mask>';
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;

    expect(el.getValidationError({ messages: { incomplete: 'Too short' } })).toBe('Too short');

    el.validationMessages = { incomplete: 'Own message' };
    expect(el.getValidationError({ messages: { incomplete: 'Too short' } })).toBe('Own message');

    el.value = '9B12';
    await el.updateComplete;
    expect(el.getValidationError({ messages: { invalid: 'Bad character' } })).toBe('Bad character');
  });

  it('follows the language of the closest lang attribute when it has no language', async () => {
    document.body.innerHTML = '<div lang="es"><dile-input-mask name="code" mask="AA00" value="AB1"></dile-input-mask></div>';
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;

    expect(el.getValidationError()).toBe('Formato no válido. Se espera: 2 letras y 2 dígitos.');
  });

  it('accepts cat as the code of Catalan', async () => {
    document.body.innerHTML = '<dile-input-mask name="code" mask="AA00" value="9B12" language="cat"></dile-input-mask>';
    const el = document.body.querySelector('dile-input-mask');
    await el.updateComplete;

    expect(el.getValidationError()).toContain("s'esperava una lletra");
  });
});
