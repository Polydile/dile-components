import { describe, it, expect, afterEach } from 'vitest';
import './button.js';
import { closeIcon } from '@dile/icons/index.js';
import '@dile/iconlib/material-icons/done.js';
import './button-icon.js';

describe('dile-button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderButton(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-button');
    await el.updateComplete;
    return el;
  }

  it('renders the slotted content inside a native button', async () => {
    const el = await renderButton('<dile-button>Click me</dile-button>');

    expect(el.shadowRoot.querySelector('button')).toBeTruthy();
    expect(el.textContent.trim()).toBe('Click me');
  });

  it('reflects the disabled property onto the native button', async () => {
    const el = await renderButton('<dile-button disabled>Click me</dile-button>');

    expect(el.shadowRoot.querySelector('button').disabled).toBe(true);
  });

  it('reflects the disabled property to the host attribute, so the disabled styles apply', async () => {
    const el = await renderButton('<dile-button>Click me</dile-button>');
    el.disabled = true;
    await el.updateComplete;

    expect(el.hasAttribute('disabled')).toBe(true);
    expect(getComputedStyle(el).pointerEvents).toBe('none');

    el.disabled = false;
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(false);
  });

  it('centers its content by default', async () => {
    const el = await renderButton('<dile-button>Click me</dile-button>');
    const style = getComputedStyle(el.shadowRoot.querySelector('button'));

    expect(style.justifyContent).toBe('center');
    expect(style.textAlign).toBe('center');
  });

  it('aligns its content with --dile-button-justify-content and --dile-button-text-align', async () => {
    const el = await renderButton(`
      <dile-button style="--dile-button-justify-content: flex-start; --dile-button-text-align: start;">Click me</dile-button>
    `);
    const style = getComputedStyle(el.shadowRoot.querySelector('button'));

    expect(style.justifyContent).toBe('flex-start');
    expect(style.textAlign).toBe('start');
  });

  it('dile-button-icon also honors --dile-button-justify-content', async () => {
    await import('./button-icon.js');
    document.body.innerHTML = '<dile-button-icon style="--dile-button-justify-content: flex-start;">Click me</dile-button-icon>';
    const el = document.body.querySelector('dile-button-icon');
    await el.updateComplete;

    expect(getComputedStyle(el.shadowRoot.querySelector('button')).justifyContent).toBe('flex-start');
  });

  it('dispatches a click event when enabled', async () => {
    const el = await renderButton('<dile-button>Click me</dile-button>');
    let clicked = false;
    el.addEventListener('click', () => { clicked = true; });

    el.shadowRoot.querySelector('button').click();

    expect(clicked).toBe(true);
  });

  it('shows a spinner icon while loading', async () => {
    const el = await renderButton('<dile-button>Save</dile-button>');
    expect(el.shadowRoot.querySelector('dile-spinner-icon')).toBeNull();

    el.loading = true;
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('dile-spinner-icon')).toBeTruthy();
  });

  it('renders the loading spinner after the label (far right)', async () => {
    const el = await renderButton('<dile-button loading>Save</dile-button>');
    const children = [...el.shadowRoot.querySelector('button').children].map(n => n.tagName.toLowerCase());
    expect(children.indexOf('dile-spinner-icon')).toBeGreaterThan(children.indexOf('slot'));
  });

  describe('icon support', () => {
    it('does not render an icon element when no icon is provided (backwards compatible)', async () => {
      const el = await renderButton('<dile-button>Plain</dile-button>');
      expect(el.shadowRoot.querySelector('dile-iconlib')).toBeNull();
    });

    it('renders a dile-iconlib icon from a "family.name" string', async () => {
      const el = await renderButton('<dile-button icon="lucide.rocket">Launch</dile-button>');
      const icon = el.shadowRoot.querySelector('dile-iconlib');
      expect(icon).toBeTruthy();
      expect(icon.getAttribute('icon')).toBe('lucide.rocket');
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });

    it('places the icon before the label by default and after it when iconPosition is "right"', async () => {
      const el = await renderButton('<dile-button icon="lucide.rocket">Launch</dile-button>');
      let children = [...el.shadowRoot.querySelector('button').children].map(n => n.tagName.toLowerCase());
      expect(children.indexOf('dile-iconlib')).toBeLessThan(children.indexOf('slot'));

      el.iconPosition = 'right';
      await el.updateComplete;
      children = [...el.shadowRoot.querySelector('button').children].map(n => n.tagName.toLowerCase());
      expect(children.indexOf('dile-iconlib')).toBeGreaterThan(children.indexOf('slot'));
    });

    it('reads the icon position from the "icon-position" attribute', async () => {
      const el = await renderButton('<dile-button icon="lucide.rocket" icon-position="right">Continue</dile-button>');
      expect(el.iconPosition).toBe('right');
      const children = [...el.shadowRoot.querySelector('button').children].map(n => n.tagName.toLowerCase());
      expect(children.indexOf('dile-iconlib')).toBeGreaterThan(children.indexOf('slot'));
    });

    it('marks the button as having text only when the slot has content', async () => {
      const withText = await renderButton('<dile-button icon="lucide.rocket">Launch</dile-button>');
      expect(withText.shadowRoot.querySelector('button').classList.contains('has-text')).toBe(true);

      const iconOnly = await renderButton('<dile-button icon="lucide.rocket" label="Launch"></dile-button>');
      expect(iconOnly.shadowRoot.querySelector('button').classList.contains('has-text')).toBe(false);
    });

    it('exposes the label as the accessible name of the inner button', async () => {
      const el = await renderButton('<dile-button icon="lucide.rocket" label="Launch rocket"></dile-button>');
      expect(el.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Launch rocket');
    });
  });

  describe('Native form submission', () => {
    it('includes name/value in the FormData when clicked', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-button type="submit" name="action" value="save">Save</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const el = document.body.querySelector('dile-button');
      await el.updateComplete;

      let capturedFormData = null;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        capturedFormData = new FormData(form);
      });

      el.shadowRoot.querySelector('button').click();

      expect(capturedFormData.get('action')).toBe('save');
    });

    it('does not submit a name/value pair when the button has no value', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-button type="submit" name="action">Save</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const el = document.body.querySelector('dile-button');
      await el.updateComplete;

      let capturedFormData = null;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        capturedFormData = new FormData(form);
      });

      el.shadowRoot.querySelector('button').click();

      expect(capturedFormData.has('action')).toBe(false);
    });

    it('participates in FormData when name is set as a JS property', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-button type="submit" value="save">Save</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const el = document.body.querySelector('dile-button');
      el.name = 'action';
      await el.updateComplete;

      expect(el.getAttribute('name')).toBe('action');

      let capturedFormData = null;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        capturedFormData = new FormData(form);
      });

      el.shadowRoot.querySelector('button').click();

      expect(capturedFormData.get('action')).toBe('save');
    });

    it('only includes the clicked button among two submit buttons with different values', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-button type="submit" name="action" value="save">Save</dile-button>
          <dile-button type="submit" name="action" value="delete">Delete</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const buttons = document.body.querySelectorAll('dile-button');
      for (const b of buttons) await b.updateComplete;

      let capturedFormData = null;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        capturedFormData = new FormData(form);
      });

      buttons[1].shadowRoot.querySelector('button').click();

      expect(capturedFormData.getAll('action')).toEqual(['delete']);
    });

    it('does not leak a stale value when the form is submitted again without a button click', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <input name="text" value="hello" />
          <dile-button type="submit" name="action" value="save">Save</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const el = document.body.querySelector('dile-button');
      await el.updateComplete;

      let capturedFormData = null;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        capturedFormData = new FormData(form);
      });

      // First submit via the button click - action=save should be present.
      el.shadowRoot.querySelector('button').click();
      expect(capturedFormData.get('action')).toBe('save');

      // Second submit programmatically, with no submitter clicked - action should NOT leak.
      form.requestSubmit();
      expect(capturedFormData.get('action')).toBeNull();
    });

    it('does not submit when the button is disabled', async () => {
      document.body.innerHTML = `
        <form id="testForm">
          <dile-button type="submit" name="action" value="save" disabled>Save</dile-button>
        </form>
      `;
      const form = document.getElementById('testForm');
      const el = document.body.querySelector('dile-button');
      await el.updateComplete;

      let submitted = false;
      form.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });

      el.shadowRoot.querySelector('button').click();

      expect(submitted).toBe(false);
    });
  });

  it('applies accessibleDescription as aria-description on the native button', async () => {
    const el = await renderButton('<dile-button>Send</dile-button>');
    const button = el.shadowRoot.querySelector('button');
    expect(button.hasAttribute('aria-description')).toBe(false);

    el.accessibleDescription = 'Fill in all the fields first';
    await el.updateComplete;
    expect(button.getAttribute('aria-description')).toBe('Fill in all the fields first');
  });
});

describe('dile-button font family', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('keeps the font of the native buttons unless --dile-button-font-family is set', async () => {
    document.body.innerHTML = '<div style="font-family: monospace"><button>Native</button><dile-button>Go</dile-button></div>';
    const el = document.body.querySelector('dile-button');
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('button');
    expect(getComputedStyle(button).fontFamily).toBe(getComputedStyle(document.body.querySelector('button')).fontFamily);

    el.style.setProperty('--dile-button-font-family', 'monospace');
    expect(getComputedStyle(button).fontFamily).toBe('monospace');
  });
});

describe('dile-button icon kinds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a family.name string with dile-iconlib and a template with dile-icon', async () => {
    document.body.innerHTML = '<dile-button icon="lucide.rocket">Go</dile-button><dile-button id="template">Close</dile-button>';
    const [byName, byTemplate] = document.body.querySelectorAll('dile-button');
    byTemplate.icon = closeIcon;
    await Promise.all([byName.updateComplete, byTemplate.updateComplete]);

    expect(byName.shadowRoot.querySelector('dile-iconlib.button-icon').getAttribute('icon')).toBe('lucide.rocket');
    const icon = byTemplate.shadowRoot.querySelector('dile-icon.button-icon');
    expect(icon.icon).toBe(closeIcon);
    expect(byTemplate.shadowRoot.querySelector('dile-iconlib.button-icon')).toBeNull();
  });
});

describe('dile-button-icon icon kinds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function innerIcon(el) {
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon.button-icon');
    await dileIcon.updateComplete;
    return dileIcon;
  }

  it('renders a family.name string from the attribute with dile-iconlib', async () => {
    document.body.innerHTML = '<dile-button-icon icon="material.done">Save</dile-button-icon>';
    const dileIcon = await innerIcon(document.body.querySelector('dile-button-icon'));
    const iconlib = dileIcon.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.done');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-done')).toBeTruthy();
  });

  it('renders a template icon set as a property', async () => {
    document.body.innerHTML = '<dile-button-icon>Close</dile-button-icon>';
    const el = document.body.querySelector('dile-button-icon');
    el.icon = closeIcon;
    const dileIcon = await innerIcon(el);
    expect(dileIcon.shadowRoot.querySelector('svg')).toBeTruthy();
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib')).toBeNull();
  });
});
