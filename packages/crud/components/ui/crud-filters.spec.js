import { describe, it, expect, afterEach, vi } from 'vitest';
import { filterToRequest } from '../../lib/dateFilters.js';
import './crud-filters.js';
import './crud-filters-inline.js';

const dateFilter = (extra = {}) => ({ name: 'from', label: 'From', type: 'date', active: false, value: '', locale: 'es', ...extra });
const rangeFilter = (extra = {}) => ({ name: 'created', label: 'Created', type: 'date_range', active: false, value: '', locale: 'es', ...extra });
const wait = (ms = 30) => new Promise(resolve => setTimeout(resolve, ms));

async function render(filters, tag = 'dile-crud-filters-inline') {
  const el = document.createElement(tag);
  const onChange = vi.fn();
  el.addEventListener('filters-changed', onChange);
  el.filters = filters;
  document.body.appendChild(el);
  await el.updateComplete;
  await wait();
  const form = el.shadowRoot.querySelector('dile-crud-filters-form');
  return { el, onChange, form, field: (name) => form.shadowRoot.querySelector(`[name="${name}"]`) };
}

function type(field, text) {
  const input = field.shadowRoot.querySelector('input');
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  return input;
}

describe('dile-crud-filters date filters', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the date fields and does not dispatch filters-changed on the first render', async () => {
    const { onChange, field } = await render([dateFilter(), rangeFilter({ active: true, value: '2026-01-01/2026-01-31' })]);
    expect(field('from').localName).toBe('dile-datepicker');
    expect(field('created').localName).toBe('dile-date-range-picker');
    expect(field('created').value).toBe('2026-01-01/2026-01-31');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('applies the date selected in the calendar', async () => {
    const { el, onChange, field } = await render([dateFilter()]);
    field('from').showDate({ detail: { selectedDate: new Date(2026, 2, 5) } });
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.filters[0]).toMatchObject({ active: true, value: '2026-03-05' });
  });

  it('only lets the user choose the date in the calendar by default, and type it with calendarOnly: false', async () => {
    const { field } = await render([dateFilter(), dateFilter({ name: 'to', calendarOnly: false })]);
    expect(field('from').shadowRoot.querySelector('input')).toBeNull();
    expect(field('from').shadowRoot.querySelector('.trigger')).toBeTruthy();
    expect(field('to').shadowRoot.querySelector('input')).toBeTruthy();
  });

  it('removes the filter at once when the date is cleared in the calendar', async () => {
    const { el, onChange, field } = await render([dateFilter({ active: true, value: '2026-03-05' })]);
    field('from').shadowRoot.querySelector('.trigger').click();
    await wait(600);
    field('from').shadowRoot.querySelector('.clear-button').click();
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.filters[0]).toMatchObject({ active: false, value: '' });
  });

  it('does not send calendarOnly to the server', () => {
    expect(filterToRequest(dateFilter({ calendarOnly: false }))).not.toHaveProperty('calendarOnly');
  });

  it('applies the range selected by the user', async () => {
    const { el, onChange, field } = await render([rangeFilter({ quickRanges: [{ label: 'January', start: '2026-01-01', end: '2026-01-31' }] })]);
    field('created').shadowRoot.querySelector('.quick-range').click();
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.filters[0]).toMatchObject({ active: true, value: '2026-01-01/2026-01-31' });
  });

  it('applies a typed date on blur, not while typing', async () => {
    const { el, onChange, field } = await render([dateFilter({ calendarOnly: false })]);
    type(field('from'), '25/12/20');
    await wait();
    const input = type(field('from'), '25/12/2026');
    await wait();
    expect(onChange).not.toHaveBeenCalled();
    input.blur();
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.filters[0]).toMatchObject({ active: true, value: '2026-12-25' });
  });

  it('applies a typed date with Enter, once', async () => {
    const { onChange, el, field } = await render([dateFilter({ calendarOnly: false })]);
    const input = type(field('from'), '25/12/2026');
    await wait();
    input.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', keyCode: 13, bubbles: true, composed: true }));
    await wait();
    expect(el.filters[0].value).toBe('2026-12-25');
    input.blur();
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('keeps the applied date when the typed one is not valid, and shows the error', async () => {
    const { el, onChange, field } = await render([dateFilter({ calendarOnly: false, active: true, value: '2026-03-05', maxDate: '2026-12-31' })]);
    type(field('from'), '01/01/2027').blur();
    await wait();
    expect(onChange).not.toHaveBeenCalled();
    expect(el.filters[0].value).toBe('2026-03-05');
    expect(field('from').errored).toBe(true);

    el.removeFilter('from');
    await wait();
    expect(field('from').errored).toBe(false);
    expect(field('from').value).toBe('');
  });

  it('removes the filter when the date is deleted', async () => {
    const { el, onChange, field } = await render([dateFilter({ calendarOnly: false, active: true, value: '2026-03-05' })]);
    type(field('from'), '').blur();
    await wait();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.filters[0]).toMatchObject({ active: false, value: '' });
  });

  it('removeFilter() clears the fields and dispatches filters-changed once per filter', async () => {
    const { el, onChange, field } = await render([
      dateFilter({ active: true, value: '2026-03-05' }),
      rangeFilter({ active: true, value: '2026-01-01/2026-01-31' }),
    ]);
    el.removeFilter('from');
    el.removeFilter('created');
    await wait();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(el.filters.map(({ active, value }) => ({ active, value }))).toEqual([{ active: false, value: '' }, { active: false, value: '' }]);
    expect(field('from').value).toBe('');
    expect(field('created').value).toBe('');
  });

  it('writes the dates in the language of the filters', async () => {
    const { el, field } = await render([dateFilter({ locale: undefined })]);
    el.language = 'es';
    await wait();
    expect(field('from').resolvedLocale).toBe('es');
  });

  it('keeps the filters menu open while the calendar is used', async () => {
    const { el, field } = await render([rangeFilter()], 'dile-crud-filters');
    const menu = el.shadowRoot.querySelector('dile-crud-list-options').shadowRoot.querySelector('dile-menu-overlay');
    menu.open();
    await wait(600);
    field('created').shadowRoot.querySelector('.trigger').click();
    await wait(600);
    field('created').shadowRoot.querySelector('.panel').click();
    expect(field('created').opened).toBe(true);
    expect(menu.opened).toBe(true);
  });

  it('does not send the options of the field to the server', () => {
    const filter = rangeFilter({ active: true, value: '2026-01-01/2026-01-31', quickRanges: ['today'], minDate: new Date(), disableDates: () => false });
    expect(filterToRequest(filter)).toEqual({ name: 'created', label: 'Created', type: 'date_range', active: true, value: '2026-01-01/2026-01-31' });
    const select = { name: 'a', type: 'select', options: [] };
    expect(filterToRequest(select)).toBe(select);
  });
});
