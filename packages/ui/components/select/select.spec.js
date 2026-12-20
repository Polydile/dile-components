import { describe, it, expect, afterEach, vi } from 'vitest';
import './select.js';

describe('dile-select', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSelect(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-select');
    await el.updateComplete;
    return el;
  }

  describe('Rendering', () => {
    it('renders with slotted native select element', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select')).toBeTruthy();
      expect(el.querySelector('select').getAttribute('slot')).toBe('select');
    });

    it('renders with a label when provided', async () => {
      const el = await renderSelect(`
        <dile-select label="Choose option">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const label = el.shadowRoot.querySelector('label');
      expect(label).toBeTruthy();
      expect(label.textContent).toBe('Choose option');
    });

    it('does not render label when not provided', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.shadowRoot.querySelector('label')).toBeNull();
    });

    it('renders an arrow icon inside select-wrapper', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const arrowIcon = el.shadowRoot.querySelector('.arrow-icon');
      expect(arrowIcon).toBeTruthy();
      expect(arrowIcon.querySelector('svg')).toBeTruthy();
    });

    it('renders message when provided', async () => {
      const el = await renderSelect(`
        <dile-select message="This is a message">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const message = el.shadowRoot.querySelector('.message');
      expect(message).toBeTruthy();
      expect(message.textContent.trim()).toBe('This is a message');
    });

    it('applies errored-msg class to message when errored is true', async () => {
      const el = await renderSelect(`
        <dile-select errored message="Error message">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const message = el.shadowRoot.querySelector('.message');
      expect(message.classList.contains('errored-msg')).toBe(true);
    });
  });

  describe('Properties', () => {
    it('reflects value property to the native select', async () => {
      const el = await renderSelect(`
        <dile-select value="2">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      expect(el.value).toBe('2');
      expect(el.querySelector('select').value).toBe('2');
    });

    it('updates select value when value property changes', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      el.value = '2';
      await el.updateComplete;

      expect(el.querySelector('select').value).toBe('2');
    });

    it('reflects disabled property to native select', async () => {
      const el = await renderSelect(`
        <dile-select disabled>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').disabled).toBe(true);
      expect(el.querySelector('select').classList.contains('disabled')).toBe(true);
    });

    it('updates disabled state dynamically', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').disabled).toBe(false);

      el.disabled = true;
      await el.updateComplete;

      expect(el.querySelector('select').disabled).toBe(true);
      expect(el.querySelector('select').classList.contains('disabled')).toBe(true);
    });

    it('applies errored class to select when errored is true', async () => {
      const el = await renderSelect(`
        <dile-select errored>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').classList.contains('errored')).toBe(true);
    });

    it('removes errored class when errored is set to false', async () => {
      const el = await renderSelect(`
        <dile-select errored>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      el.errored = false;
      await el.updateComplete;

      expect(el.querySelector('select').classList.contains('errored')).toBe(false);
    });
  });

  describe('Accessibility Attributes', () => {
    it('generates unique ID for label association', async () => {
      const el = await renderSelect(`
        <dile-select label="Select option">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const label = el.shadowRoot.querySelector('label');
      const selectId = el.querySelector('select').id;

      expect(selectId).toMatch(/^dile-select-/);
      expect(label.getAttribute('for')).toBe(selectId);
    });

    it('assigns ID to slotted select element', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').id).toMatch(/^dile-select-/);
    });

    it('preserves existing ID on select element', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select" id="my-custom-id">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').id).toBe('my-custom-id');
    });

    it('sets aria-invalid="true" when errored is true', async () => {
      const el = await renderSelect(`
        <dile-select errored>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').getAttribute('aria-invalid')).toBe('true');
    });

    it('sets aria-invalid="false" when errored is false', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').getAttribute('aria-invalid')).toBe('false');
    });

    it('sets the message as aria-description of the select when message exists', async () => {
      const el = await renderSelect(`
        <dile-select message="Error message">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').getAttribute('aria-description')).toBe('Error message');
    });

    it('updates and removes aria-description when message changes', async () => {
      const el = await renderSelect(`
        <dile-select message="Error message">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);
      const select = el.querySelector('select');

      el.message = 'Another error';
      await el.updateComplete;
      expect(select.getAttribute('aria-description')).toBe('Another error');

      el.message = '';
      await el.updateComplete;
      expect(select.hasAttribute('aria-description')).toBe(false);
    });

    it('does not touch an aria-describedby set by the author on the select', async () => {
      const el = await renderSelect(`
        <dile-select message="Error message">
          <select slot="select" aria-describedby="help">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);
      const select = el.querySelector('select');
      el.message = '';
      await el.updateComplete;
      expect(select.getAttribute('aria-describedby')).toBe('help');
    });

    it('focuses the select when the visible label is clicked', async () => {
      const el = await renderSelect(`
        <dile-select label="Fruit">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);
      const focusSpy = vi.spyOn(el.querySelector('select'), 'focus');
      el.shadowRoot.querySelector('label').click();
      expect(focusSpy).toHaveBeenCalledTimes(1);
    });

    it('does not focus a disabled select when the label is clicked', async () => {
      const el = await renderSelect(`
        <dile-select label="Fruit" disabled>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);
      const focusSpy = vi.spyOn(el.querySelector('select'), 'focus');
      el.shadowRoot.querySelector('label').click();
      expect(focusSpy).not.toHaveBeenCalled();
    });

    it('sets aria-disabled attribute when disabled', async () => {
      const el = await renderSelect(`
        <dile-select disabled>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.querySelector('select').getAttribute('aria-disabled')).toBe('true');
    });

    it('has aria-hidden on arrow icon', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const arrowIcon = el.shadowRoot.querySelector('.arrow-icon');
      expect(arrowIcon.getAttribute('aria-hidden')).toBe('true');
    });

    it('sets message as role="status" with aria-live="polite"', async () => {
      const el = await renderSelect(`
        <dile-select message="Message">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const message = el.shadowRoot.querySelector('.message');
      expect(message.getAttribute('role')).toBe('status');
      expect(message.getAttribute('aria-live')).toBe('polite');
    });
  });

  describe('Events', () => {
    it('dispatches element-changed event on value change', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      let eventFired = false;
      let eventDetail = null;
      el.addEventListener('element-changed', (e) => {
        eventFired = true;
        eventDetail = e.detail;
      });

      el.querySelector('select').value = '2';
      el.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }));
      await el.updateComplete;

      expect(eventFired).toBe(true);
      expect(eventDetail.value).toBe('2');
    });

    it('does not dispatch element-changed on quietChange', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      let eventCount = 0;
      el.addEventListener('element-changed', () => {
        eventCount++;
      });

      el.quietChange('2');
      await el.updateComplete;

      expect(el.value).toBe('2');
      expect(eventCount).toBe(0);
    });
  });

  describe('Methods', () => {
    it('clear() sets value to empty string', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      el.clear();
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(el.querySelector('select').value).toBe('');
    });

    it('clear() selects the empty option', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="">Choose...</option>
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      el.clear();
      await el.updateComplete;

      const select = el.querySelector('select');
      expect(select.value).toBe('');
      expect(select.selectedIndex).toBe(0);
    });

    it('selects the empty option when value is set to null or undefined', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="">Choose...</option>
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);
      const select = el.querySelector('select');

      el.value = null;
      await el.updateComplete;
      expect(select.selectedIndex).toBe(0);

      el.value = '1';
      await el.updateComplete;
      el.value = undefined;
      await el.updateComplete;
      expect(select.selectedIndex).toBe(0);
    });

    it('getOptionByValue() returns the correct option', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
            <option value="3">Option 3</option>
          </select>
        </dile-select>
      `);

      const option = el.getOptionByValue('2');
      expect(option).toBeTruthy();
      expect(option.value).toBe('2');
      expect(option.textContent).toBe('Option 2');
    });

    it('getOptionByValue() returns undefined for non-existent value', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      const option = el.getOptionByValue('999');
      expect(option).toBeUndefined();
    });

    it('quietChange() updates value without emitting event', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      let eventCount = 0;
      el.addEventListener('element-changed', () => {
        eventCount++;
      });

      el.quietChange('2');
      await el.updateComplete;

      expect(el.value).toBe('2');
      expect(el.querySelector('select').value).toBe('2');
      expect(eventCount).toBe(0);
    });
  });

  describe('hideErrorOnInput', () => {
    it('clears error message when value changes with hideErrorOnInput', async () => {
      const el = await renderSelect(`
        <dile-select errored message="Error" hideErrorOnInput>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      expect(el.errored).toBe(true);
      expect(el.message).toBe('Error');

      el.querySelector('select').value = '2';
      el.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }));
      await el.updateComplete;

      expect(el.errored).toBe(false);
      expect(el.message).toBe('');
    });

    it('does not clear error when hideErrorOnInput is false', async () => {
      const el = await renderSelect(`
        <dile-select errored message="Error">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `);

      el.querySelector('select').value = '2';
      el.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }));
      await el.updateComplete;

      expect(el.errored).toBe(true);
      expect(el.message).toBe('Error');
    });
  });

  describe('quietOnStart', () => {
    it('does not emit element-changed on initialization with quietOnStart', async () => {
      let eventCount = 0;
      document.body.innerHTML = `
        <dile-select value="1" quietOnStart>
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </dile-select>
      `;
      const el = document.body.querySelector('dile-select');
      el.addEventListener('element-changed', () => {
        eventCount++;
      });

      await el.updateComplete;

      // Initial setup should not emit event
      expect(eventCount).toBe(0);
    });
  });

  describe('Form Association', () => {
    it('is form-associated', async () => {
      const el = await renderSelect(`
        <dile-select>
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      expect(el.internals).toBeTruthy();
    });

    it('sets form value through ElementInternals', async () => {
      const el = await renderSelect(`
        <dile-select value="1">
          <select slot="select">
            <option value="1">Option 1</option>
          </select>
        </dile-select>
      `);

      el.value = '1';
      await el.updateComplete;

      expect(el.internals.form).toBeDefined();
    });

    it('participates in FormData when name is set as an attribute', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-select name="fruit" value="1">
            <select slot="select">
              <option value="1">Option 1</option>
              <option value="2">Option 2</option>
            </select>
          </dile-select>
        </form>
      `;
      const el = document.body.querySelector('dile-select');
      await el.updateComplete;

      const data = new FormData(document.getElementById('testForm'));
      expect(data.get('fruit')).toBe('1');
    });

    it('participates in FormData when name is set as a JS property', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-select value="1">
            <select slot="select">
              <option value="1">Option 1</option>
              <option value="2">Option 2</option>
            </select>
          </dile-select>
        </form>
      `;
      const el = document.body.querySelector('dile-select');
      el.name = 'fruit';
      await el.updateComplete;

      expect(el.getAttribute('name')).toBe('fruit');

      const data = new FormData(document.getElementById('testForm'));
      expect(data.get('fruit')).toBe('1');
    });
  });

  describe('accessibleLabel', () => {
    it('applies accessibleLabel as aria-label on the slotted select when there is no label', async () => {
      const el = await renderSelect(`
        <dile-select accessiblelabel="VAT">
          <select slot="select">
            <option value="21">21 %</option>
          </select>
        </dile-select>
      `);
      expect(el.querySelector('select').getAttribute('aria-label')).toBe('VAT');
    });

    it('names the select with the visible label, which takes precedence over accessibleLabel', async () => {
      const el = await renderSelect(`
        <dile-select label="VAT" accessiblelabel="Line VAT">
          <select slot="select">
            <option value="21">21 %</option>
          </select>
        </dile-select>
      `);
      const select = el.querySelector('select');
      expect(select.getAttribute('aria-label')).toBe('VAT');
      expect(el.shadowRoot.querySelector('label').getAttribute('for')).toBe(select.id);
    });

    it('updates the aria-label when label or accessibleLabel change', async () => {
      const el = await renderSelect(`
        <dile-select accessiblelabel="VAT">
          <select slot="select">
            <option value="21">21 %</option>
          </select>
        </dile-select>
      `);
      const select = el.querySelector('select');
      el.label = 'Tax';
      await el.updateComplete;
      expect(select.getAttribute('aria-label')).toBe('Tax');
      el.label = '';
      el.accessibleLabel = '';
      await el.updateComplete;
      expect(select.hasAttribute('aria-label')).toBe(false);
    });

    it('keeps an aria-label set directly by the author on the select', async () => {
      const el = await renderSelect(`
        <dile-select label="VAT" accessiblelabel="Line VAT">
          <select slot="select" aria-label="Custom">
            <option value="21">21 %</option>
          </select>
        </dile-select>
      `);
      expect(el.querySelector('select').getAttribute('aria-label')).toBe('Custom');
    });
  });
});

describe('dile-select options loaded after the value', () => {
  // MutationObserver callbacks run as microtasks
  const flush = () => new Promise((resolve) => setTimeout(resolve));

  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderEmptySelect() {
    document.body.innerHTML = `
      <dile-select name="category">
        <select slot="select">
          <option value="">No category</option>
        </select>
      </dile-select>
    `;
    const el = document.body.querySelector('dile-select');
    await el.updateComplete;
    return el;
  }

  function addOption(select, value, text) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
  }

  it('selects the option when it is added after the value was set, keeping the value', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    el.value = 'b';
    await el.updateComplete;
    expect(select.value).toBe('');
    expect(el.value).toBe('b');

    const events = [];
    el.addEventListener('element-changed', (e) => events.push(e.detail.value));
    addOption(select, 'a', 'A');
    addOption(select, 'b', 'B');
    await flush();
    await el.updateComplete;

    expect(select.value).toBe('b');
    expect(el.value).toBe('b');
    expect(events).toEqual([]);
  });

  it('does not overwrite the value while the option is still missing', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    el.value = 'b';
    await el.updateComplete;

    addOption(select, 'a', 'A');
    await flush();
    await el.updateComplete;

    expect(el.value).toBe('b');
    expect(select.value).toBe('');
  });

  it('selects the option when the options are replaced with innerHTML', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    el.value = 'b';
    await el.updateComplete;

    select.innerHTML = '<option value="">-</option><option value="a">A</option><option value="b">B</option>';
    await flush();

    expect(select.value).toBe('b');
    expect(el.value).toBe('b');
  });

  it('applies the value when an option value attribute changes to match it', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    addOption(select, 'tmp', 'B');
    el.value = 'b';
    await el.updateComplete;
    await flush();
    expect(select.value).toBe('');

    select.options[1].setAttribute('value', 'b');
    await flush();

    expect(select.value).toBe('b');
  });

  it('still updates the value when the user changes the selection afterwards', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    el.value = 'b';
    await el.updateComplete;
    addOption(select, 'a', 'A');
    addOption(select, 'b', 'B');
    await flush();

    const events = [];
    el.addEventListener('element-changed', (e) => events.push(e.detail.value));
    select.value = 'a';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;

    expect(el.value).toBe('a');
    expect(events).toEqual(['a']);
  });

  it('applies the value and listens to changes when the slotted select is replaced', async () => {
    const el = await renderEmptySelect();
    el.value = 'b';
    el.disabled = true;
    await el.updateComplete;

    const newSelect = document.createElement('select');
    newSelect.slot = 'select';
    newSelect.innerHTML = '<option value="a">A</option><option value="b">B</option>';
    el.querySelector('select').remove();
    el.appendChild(newSelect);
    await flush();
    await el.updateComplete;

    expect(newSelect.value).toBe('b');
    expect(el.value).toBe('b');
    expect(newSelect.disabled).toBe(true);
    expect(newSelect.id).toBe(el.selectId);

    newSelect.value = 'a';
    newSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe('a');
  });

  it('applies the value to options added while disconnected and reconnected', async () => {
    const el = await renderEmptySelect();
    const select = el.querySelector('select');
    el.value = 'b';
    await el.updateComplete;
    el.remove();
    addOption(select, 'b', 'B');
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();

    expect(select.value).toBe('b');
  });
});

describe('dile-select required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator and sets aria-required on the slotted select', async () => {
    document.body.innerHTML = '<dile-select label="Color" required><select slot="select"><option value="">-</option></select></dile-select>';
    const el = document.body.querySelector('dile-select');
    await el.updateComplete;
    const select = el.querySelector('select');
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
    expect(select.getAttribute('aria-required')).toBe('true');
    el.required = false;
    await el.updateComplete;
    expect(select.hasAttribute('aria-required')).toBe(false);
  });

});

describe('dile-select disabled background', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can be customized', async () => {
    document.body.innerHTML = '<dile-select disabled><select slot="select"><option value="a">A</option></select></dile-select>';
    const el = document.body.querySelector('dile-select');
    await el.updateComplete;
    const field = getComputedStyle(el.querySelector('select'));
    expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
    el.style.setProperty('--dile-input-disabled-background-color', 'rgb(1, 2, 3)');
    expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('dile-select disabled text color', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is softer than the normal one and can be customized', async () => {
    document.body.innerHTML = '<dile-select disabled><select slot="select"><option value="a">A</option></select></dile-select>';
    const el = document.body.querySelector('dile-select');
    await el.updateComplete;
    expect(getComputedStyle(el.querySelector('select')).opacity).toBe('1');
    const field = getComputedStyle(el.querySelector('select'));
    expect(field.color).toBe('color(srgb 0.188235 0.188235 0.188235 / 0.72)');
    el.style.setProperty('--dile-input-disabled-color', 'rgb(1, 2, 3)');
    expect(field.color).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(el.shadowRoot.querySelector('.arrow-icon')).opacity).toBe('0.5');
  });
});
