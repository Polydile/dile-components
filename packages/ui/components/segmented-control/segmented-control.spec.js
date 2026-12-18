import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { LitElement, html } from 'lit';
import { DileForm } from '../../mixins/form/index.js';
import '@dile/iconlib/lucide-icons/list.js';
import './segmented-control.js';

const OPTIONS = `
  <dile-segment value="day">Day</dile-segment>
  <dile-segment value="week">Week</dile-segment>
  <dile-segment value="month">Month</dile-segment>
`;

describe('dile-segmented-control', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const settle = async (el) => {
    await el.updateComplete;
    await Promise.all(el.segments.map((segment) => segment.updateComplete));
  };
  async function render(attributes = '', options = OPTIONS, wrap = (control) => control) {
    document.body.innerHTML = wrap(`<dile-segmented-control ${attributes}>${options}</dile-segmented-control>`);
    const el = document.querySelector('dile-segmented-control');
    await settle(el);
    return el;
  }
  const button = (el, index) => el.segments[index].shadowRoot.querySelector('button');
  const checked = (el) => el.segments.map((_, index) => button(el, index).getAttribute('aria-checked'));
  const tabindexes = (el) => el.segments.map((_, index) => button(el, index).getAttribute('tabindex'));
  const animations = (el, index) => el.segments[index].shadowRoot.querySelector('.capsule').getAnimations()
    .filter((animation) => !(animation instanceof CSSTransition));

  it('selects the option of its value, or none', async () => {
    const el = await render('value="week"');
    expect(checked(el)).toEqual(['false', 'true', 'false']);
    expect(tabindexes(el)).toEqual(['-1', '0', '-1']);

    el.value = 'other';
    await settle(el);
    expect(checked(el)).toEqual(['false', 'false', 'false']);
    expect(tabindexes(el)).toEqual(['0', '-1', '-1']);
  });

  it('is a radio group with an accessible name', async () => {
    const el = await render('label="Period" required');
    const group = () => el.shadowRoot.querySelector('[role="radiogroup"]');
    expect(el.shadowRoot.getElementById(group().getAttribute('aria-labelledby')).textContent).toBe('Period');
    expect(group().getAttribute('aria-required')).toBe('true');

    el.label = '';
    el.accessibleLabel = 'Time';
    await el.updateComplete;
    expect(group().hasAttribute('aria-labelledby')).toBe(false);
    expect(group().getAttribute('aria-label')).toBe('Time');
  });

  it('dispatches its event only when the user selects another option', async () => {
    const el = await render('name="period" value="day"');
    const changed = vi.fn();
    const elementChanged = vi.fn();
    const inner = vi.fn();
    document.body.addEventListener('dile-segmented-control-changed', changed, { once: true });
    el.addEventListener('element-changed', elementChanged);
    el.parentElement.addEventListener('dile-segment-selected', inner, { once: true });

    button(el, 0).click();
    await settle(el);
    expect(changed).not.toHaveBeenCalled();

    button(el, 2).click();
    await settle(el);
    expect(el.value).toBe('month');
    expect(changed.mock.calls[0][0].detail).toEqual({ name: 'period', value: 'month' });
    expect(elementChanged.mock.calls[0][0].detail).toEqual({ name: 'period', value: 'month' });
    expect(inner).not.toHaveBeenCalled();

    el.value = 'week';
    await settle(el);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(elementChanged).toHaveBeenCalledTimes(2);
  });

  it('moves the selection with the keyboard, skipping the disabled options', async () => {
    const el = await render('value="a"', `
      <dile-segment value="a">A</dile-segment>
      <dile-segment value="b" disabled>B</dile-segment>
      <dile-segment value="c">C</dile-segment>
    `);
    el.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(el.value).toBe('c');
    expect(document.activeElement).toBe(el.segments[2]);
    await settle(el);
    await userEvent.keyboard('{ArrowRight}');
    expect(el.value).toBe('a');
    await userEvent.keyboard('{End}');
    expect(el.value).toBe('c');
    await userEvent.keyboard('{Home}');
    expect(el.value).toBe('a');

    button(el, 1).click();
    expect(el.value).toBe('a');
  });

  it('follows the reading direction with the arrow keys', async () => {
    const el = await render('value="day"', OPTIONS, (control) => `<div dir="rtl">${control}</div>`);
    el.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(el.value).toBe('week');
  });

  it('slides the background from the previous option, unless there is no transition', async () => {
    const el = await render('value="day" style="--dile-segmented-control-transition-duration: 5s"');
    expect(animations(el, 0)).toHaveLength(0);

    el.value = 'month';
    await settle(el);
    await vi.waitFor(() => expect(animations(el, 2)).toHaveLength(1));
    const [first] = animations(el, 2)[0].effect.getKeyframes();
    const distance = el.segments[0].getBoundingClientRect().left - el.segments[2].getBoundingClientRect().left;
    expect(new DOMMatrix(first.transform).e).toBeCloseTo(distance, 0);
    expect(animations(el, 2)[0].effect.getTiming().duration).toBe(5000);

    el.style.setProperty('--dile-segmented-control-transition-duration', '0s');
    el.value = 'week';
    await settle(el);
    expect(animations(el, 1)).toHaveLength(0);
  });

  it('shows the icons, and hides the texts with icon-only', async () => {
    const el = await render('value="list"', `
      <dile-segment value="list" icon="lucide.list">List</dile-segment>
      <dile-segment value="text">Only text</dile-segment>
    `);
    const width = el.segments[0].offsetWidth;
    expect(el.segments[0].shadowRoot.querySelector('dile-icon').icon).toBe('lucide.list');

    el.iconOnly = true;
    await settle(el);
    expect(el.segments[0].offsetWidth).toBeLessThan(width);
    expect(button(el, 0).title).toBe('List');
    expect(el.segments[0].shadowRoot.querySelector('.visually-hidden slot')).toBeTruthy();
    expect(el.segments[1].shadowRoot.querySelector('.visually-hidden')).toBeNull();
  });

  it('gives the same width to all the options with full-width', async () => {
    const el = await render('full-width', OPTIONS, (control) => `<div style="width: 600px">${control}</div>`);
    const widths = el.segments.map((segment) => Math.round(segment.getBoundingClientRect().width));
    expect(el.offsetWidth).toBe(600);
    expect(new Set(widths).size).toBe(1);
  });

  it('selects an option added later', async () => {
    const el = await render('value="year"');
    el.insertAdjacentHTML('beforeend', '<dile-segment value="year">Year</dile-segment>');
    await vi.waitFor(() => expect(checked(el)).toEqual(['false', 'false', 'false', 'true']));
  });

  describe('in a form', () => {
    const inForm = (control) => `<form><fieldset>${control}</fieldset></form>`;
    const data = () => [...new FormData(document.querySelector('form'))];

    it('sends its value and restores the initial one on reset', async () => {
      const el = await render('name="period" value="day"', OPTIONS, inForm);
      expect(data()).toEqual([['period', 'day']]);
      button(el, 1).click();
      await settle(el);
      expect(data()).toEqual([['period', 'week']]);

      document.querySelector('form').reset();
      await settle(el);
      expect(el.value).toBe('day');
      el.clear();
      await settle(el);
      expect(data()).toEqual([]);
    });

    it('does not submit the form when an option is clicked', async () => {
      const el = await render('name="period"', OPTIONS, inForm);
      const submit = vi.fn((e) => e.preventDefault());
      document.querySelector('form').addEventListener('submit', submit);
      button(el, 1).click();
      expect(submit).not.toHaveBeenCalled();
    });

    it('blocks the submit when it is required and empty', async () => {
      const el = await render('name="period" required', OPTIONS, inForm);
      const form = document.querySelector('form');
      expect(form.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      button(el, 1).click();
      await settle(el);
      expect(form.checkValidity()).toBe(true);
    });

    it('is disabled by its property or by a fieldset', async () => {
      const el = await render('name="period" value="day"', OPTIONS, inForm);
      document.querySelector('fieldset').disabled = true;
      await settle(el);
      await vi.waitFor(() => expect(button(el, 1).disabled).toBe(true));
      button(el, 1).click();
      expect(el.value).toBe('day');
      expect(data()).toEqual([]);

      document.querySelector('fieldset').disabled = false;
      el.disabled = true;
      await settle(el);
      expect(button(el, 1).disabled).toBe(true);
    });

    it('works in a DileForm', async () => {
      customElements.define('test-segmented-form', class extends DileForm(LitElement) {
        render() {
          return html`
            <dile-segmented-control name="period" required>
              <dile-segment value="day">Day</dile-segment>
              <dile-segment value="week">Week</dile-segment>
            </dile-segmented-control>
          `;
        }
      });
      const form = document.createElement('test-segmented-form');
      document.body.append(form);
      await form.updateComplete;
      const el = form.shadowRoot.querySelector('dile-segmented-control');
      await settle(el);
      form.validate();
      await settle(el);
      expect(el.errored).toBe(true);

      await form.setData({ period: 'week' });
      await settle(el);
      expect(checked(el)).toEqual(['false', 'true']);
      expect(form.getData()).toEqual({ period: 'week' });
    });

    it('shows the error and clears it when the user selects an option', async () => {
      const el = await render('message="Choose one" errored hideErrorOnInput');
      const group = el.shadowRoot.querySelector('[role="radiogroup"]');
      expect(group.getAttribute('aria-invalid')).toBe('true');
      expect(el.shadowRoot.getElementById(group.getAttribute('aria-describedby')).textContent).toBe('Choose one');
      button(el, 0).click();
      await settle(el);
      expect(el.errored).toBe(false);
      expect(el.shadowRoot.querySelector('.message')).toBeNull();
    });
  });
});
