import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html } from 'lit';
import './data-grid.js';

describe('dile-data-grid', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createDataGrid(props = {}) {
    const el = document.createElement('dile-data-grid');
    Object.assign(el, props);
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  const sampleColumns = [
    { field: 'id', header: 'ID', sortable: true, width: '80px', align: 'center' },
    { field: 'name', header: 'Name', sortable: true },
    { field: 'age', header: 'Age', sortable: true, align: 'right' },
    {
      header: 'Custom',
      render: (row) => html`<span class="custom-badge">${row.name} (${row.age})</span>`,
    },
  ];

  const sampleItems = [
    { id: 1, name: 'Carlos', age: 30 },
    { id: 2, name: 'Ana', age: 25 },
    { id: 3, name: 'Beatriz', age: 35 },
  ];

  it('renders default empty message when items is empty', async () => {
    const el = await createDataGrid({ columns: sampleColumns, items: [] });
    const emptyCell = el.shadowRoot.querySelector('.empty-cell');
    expect(emptyCell).toBeTruthy();
    expect(emptyCell.textContent.trim()).toBe('No data available');
  });

  it('renders customized empty message', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: [],
      emptyMessage: 'Nothing found',
    });
    const emptyCell = el.shadowRoot.querySelector('.empty-cell');
    expect(emptyCell).toBeTruthy();
    expect(emptyCell.textContent.trim()).toBe('Nothing found');
  });

  it('renders column headers and data rows correctly', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
    });

    const headers = el.shadowRoot.querySelectorAll('th');
    expect(headers.length).toBe(4);
    expect(headers[0].textContent).toContain('ID');
    expect(headers[1].textContent).toContain('Name');
    expect(headers[2].textContent).toContain('Age');
    expect(headers[3].textContent).toContain('Custom');

    const rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);

    const firstRowCells = rows[0].querySelectorAll('td');
    expect(firstRowCells[0].textContent.trim()).toBe('1');
    expect(firstRowCells[1].textContent.trim()).toBe('Carlos');
    expect(firstRowCells[2].textContent.trim()).toBe('30');
    expect(firstRowCells[3].querySelector('.custom-badge')).toBeTruthy();
    expect(firstRowCells[3].textContent.trim()).toBe('Carlos (30)');
  });

  it('sorts strings ascending and descending on client sortMode', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      sortMode: 'client',
    });

    const nameHeader = el.shadowRoot.querySelectorAll('th')[1];

    // Click 1: sort asc by name
    nameHeader.click();
    await el.updateComplete;

    let rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[1].textContent.trim()).toBe('Ana');
    expect(rows[1].querySelectorAll('td')[1].textContent.trim()).toBe('Beatriz');
    expect(rows[2].querySelectorAll('td')[1].textContent.trim()).toBe('Carlos');

    // Click 2: sort desc by name
    nameHeader.click();
    await el.updateComplete;

    rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[1].textContent.trim()).toBe('Carlos');
    expect(rows[1].querySelectorAll('td')[1].textContent.trim()).toBe('Beatriz');
    expect(rows[2].querySelectorAll('td')[1].textContent.trim()).toBe('Ana');

    // Click 3: reset sort
    nameHeader.click();
    await el.updateComplete;

    rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[1].textContent.trim()).toBe('Carlos');
    expect(rows[1].querySelectorAll('td')[1].textContent.trim()).toBe('Ana');
    expect(rows[2].querySelectorAll('td')[1].textContent.trim()).toBe('Beatriz');
  });

  it('sorts numbers properly in client mode', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      sortMode: 'client',
    });

    const ageHeader = el.shadowRoot.querySelectorAll('th')[2];

    // Click: sort asc by age
    ageHeader.click();
    await el.updateComplete;

    let rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[2].textContent.trim()).toBe('25');
    expect(rows[1].querySelectorAll('td')[2].textContent.trim()).toBe('30');
    expect(rows[2].querySelectorAll('td')[2].textContent.trim()).toBe('35');

    // Click: sort desc by age
    ageHeader.click();
    await el.updateComplete;

    rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[2].textContent.trim()).toBe('35');
    expect(rows[1].querySelectorAll('td')[2].textContent.trim()).toBe('30');
    expect(rows[2].querySelectorAll('td')[2].textContent.trim()).toBe('25');
  });

  it('supports custom column comparators', async () => {
    const customColumns = [
      {
        field: 'date',
        header: 'Date',
        sortable: true,
        comparator: (valA, valB) => new Date(valA).getTime() - new Date(valB).getTime(),
      },
    ];
    const items = [
      { date: '2026-05-10' },
      { date: '2025-01-01' },
      { date: '2026-01-15' },
    ];

    const el = await createDataGrid({
      columns: customColumns,
      items,
      sortMode: 'client',
    });

    const dateHeader = el.shadowRoot.querySelector('th');
    dateHeader.click();
    await el.updateComplete;

    let rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelector('td').textContent.trim()).toBe('2025-01-01');
    expect(rows[1].querySelector('td').textContent.trim()).toBe('2026-01-15');
    expect(rows[2].querySelector('td').textContent.trim()).toBe('2026-05-10');
  });

  it('dispatches dile-data-grid-sort event on header click', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
    });

    let sortEventDetail = null;
    el.addEventListener('dile-data-grid-sort', (e) => {
      sortEventDetail = e.detail;
    });

    const nameHeader = el.shadowRoot.querySelectorAll('th')[1];
    nameHeader.click();

    expect(sortEventDetail).toBeTruthy();
    expect(sortEventDetail.field).toBe('name');
    expect(sortEventDetail.direction).toBe('asc');
    expect(sortEventDetail.column.field).toBe('name');
  });

  it('dispatches dile-data-grid-row-click event on row click', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
    });

    let rowClickDetail = null;
    el.addEventListener('dile-data-grid-row-click', (e) => {
      rowClickDetail = e.detail;
    });

    const secondRow = el.shadowRoot.querySelectorAll('tbody tr')[1];
    secondRow.click();

    expect(rowClickDetail).toBeTruthy();
    expect(rowClickDetail.row.id).toBe(2);
    expect(rowClickDetail.row.name).toBe('Ana');
    expect(rowClickDetail.index).toBe(1);
  });

  it('does not re-order displayed items internally when sortMode is external', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      sortMode: 'external',
    });

    const nameHeader = el.shadowRoot.querySelectorAll('th')[1];
    nameHeader.click();
    await el.updateComplete;

    // Items order should remain unchanged
    const rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].querySelectorAll('td')[1].textContent.trim()).toBe('Carlos');
    expect(rows[1].querySelectorAll('td')[1].textContent.trim()).toBe('Ana');
    expect(rows[2].querySelectorAll('td')[1].textContent.trim()).toBe('Beatriz');
  });

  it('sets data-label attribute for responsive card mode', async () => {
    const el = await createDataGrid({
      columns: [
        { field: 'name', header: 'Full Name' },
        { field: 'role', header: 'Role', hideCardLabel: true },
        { field: 'notes', header: 'Notes', hideOnCard: true },
      ],
      items: [{ name: 'Elena', role: 'Dev', notes: 'Secret' }],
    });

    const cells = el.shadowRoot.querySelectorAll('tbody tr td');
    expect(cells[0].getAttribute('data-label')).toBe('Full Name');
    expect(cells[1].getAttribute('data-label')).toBe('');
    expect(cells[1].classList.contains('no-card-label')).toBe(true);
    expect(cells[2].classList.contains('hide-on-card')).toBe(true);
  });

  it('reflects responsiveMode attribute', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      responsiveMode: 'cards',
    });

    expect(el.getAttribute('responsive-mode')).toBe('cards');
  });

  it('applies sticky-left class when stickyFirstColumn is true or column.sticky is set', async () => {
    const el = await createDataGrid({
      columns: [
        { field: 'name', header: 'Name', sticky: true },
        { field: 'city', header: 'City' },
        { field: 'action', header: 'Action', sticky: 'right' },
      ],
      items: [{ name: 'Carlos', city: 'Madrid', action: 'Edit' }],
    });

    const ths = el.shadowRoot.querySelectorAll('th');
    const tds = el.shadowRoot.querySelectorAll('tbody tr td');

    expect(ths[0].classList.contains('sticky-left')).toBe(true);
    expect(tds[0].classList.contains('sticky-left')).toBe(true);

    expect(ths[1].classList.contains('sticky-left')).toBe(false);
    expect(tds[1].classList.contains('sticky-left')).toBe(false);

    expect(ths[2].classList.contains('sticky-right')).toBe(true);
    expect(tds[2].classList.contains('sticky-right')).toBe(true);
  });

  it('applies sticky-left to the first column when stickyFirstColumn property is set without selection', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      stickyFirstColumn: true,
    });

    const ths = el.shadowRoot.querySelectorAll('th');
    const tds = el.shadowRoot.querySelectorAll('tbody tr td');

    expect(ths[0].classList.contains('sticky-left')).toBe(true);
    expect(tds[0].classList.contains('sticky-left')).toBe(true);
    expect(ths[1].classList.contains('sticky-left')).toBe(false);
  });

  it('handles sticky columns properly when selectable is true and stickyFirstColumn is true', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      selectable: true,
      stickyFirstColumn: true,
    });

    const ths = el.shadowRoot.querySelectorAll('th');
    const tds = el.shadowRoot.querySelectorAll('tbody tr td');

    // th[0] is selection cell -> sticky-left
    expect(ths[0].classList.contains('selection-cell')).toBe(true);
    expect(ths[0].classList.contains('sticky-left')).toBe(true);
    expect(tds[0].classList.contains('selection-cell')).toBe(true);
    expect(tds[0].classList.contains('sticky-left')).toBe(true);

    // th[1] is first data column -> sticky-left-after-selection
    expect(ths[1].classList.contains('sticky-left-after-selection')).toBe(true);
    expect(tds[1].classList.contains('sticky-left-after-selection')).toBe(true);
  });

  it('renders selection column when selectable is true and checks items matching selectedIds', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      selectable: true,
      selectedIds: [2],
    });

    const ths = el.shadowRoot.querySelectorAll('th');
    expect(ths.length).toBe(5);
    expect(ths[0].classList.contains('selection-cell')).toBe(true);

    const rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);

    const checkboxes = el.shadowRoot.querySelectorAll('dile-checkbox');
    expect(checkboxes.length).toBe(3);
    expect(checkboxes[0].checked).toBe(false);
    expect(checkboxes[1].checked).toBe(true);
    expect(checkboxes[2].checked).toBe(false);
  });

  it('dispatches dile-data-grid-item-selected (and no item-checkbox-changed) when a checkbox is toggled', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: sampleItems,
      selectable: true,
      selectedIds: [],
    });

    let itemCheckboxDispatched = false;
    let gridItemSelectedDetail = null;

    el.addEventListener('item-checkbox-changed', () => {
      itemCheckboxDispatched = true;
    });
    el.addEventListener('dile-data-grid-item-selected', (e) => {
      gridItemSelectedDetail = e.detail;
    });

    const firstCheckbox = el.shadowRoot.querySelectorAll('dile-checkbox')[0];
    await firstCheckbox.updateComplete;
    const clickTarget = firstCheckbox.shadowRoot?.querySelector('div') || firstCheckbox;
    clickTarget.click();
    await el.updateComplete;

    expect(gridItemSelectedDetail).toBeTruthy();
    expect(gridItemSelectedDetail.checked).toBe(true);
    expect(gridItemSelectedDetail.itemId).toBe(1);
    expect(gridItemSelectedDetail.index).toBe(0);
    expect(itemCheckboxDispatched).toBe(false);
  });

  it('applies rowClass custom class to table rows', async () => {
    const el = await createDataGrid({
      columns: sampleColumns,
      items: [
        { id: 1, name: 'Carlos', deleted_at: null },
        { id: 2, name: 'Ana', deleted_at: '2026-01-01' },
      ],
      rowClass: (row) => (row.deleted_at ? 'is-deleted' : ''),
    });

    const rows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(rows[0].classList.contains('is-deleted')).toBe(false);
    expect(rows[1].classList.contains('is-deleted')).toBe(true);
  });

  it('supports custom computeRowId function', async () => {
    const customItems = [
      { uuid: 'abc-1', name: 'Carlos' },
      { uuid: 'xyz-2', name: 'Ana' },
    ];
    const el = await createDataGrid({
      columns: [{ field: 'name', header: 'Name' }],
      items: customItems,
      selectable: true,
      computeRowId: (row) => row.uuid,
      selectedIds: ['xyz-2'],
    });

    const checkboxes = el.shadowRoot.querySelectorAll('dile-checkbox');
    expect(checkboxes[0].checked).toBe(false);
    expect(checkboxes[1].checked).toBe(true);
  });

  it('reads sortMode and emptyMessage from their kebab-case HTML attributes', async () => {
    document.body.innerHTML = `
      <dile-data-grid sort-mode="external" empty-message="Nothing here"></dile-data-grid>
    `;
    const el = document.body.querySelector('dile-data-grid');
    await el.updateComplete;

    expect(el.sortMode).toBe('external');
    expect(el.emptyMessage).toBe('Nothing here');

    el.items = [];
    await el.updateComplete;
    const emptyCell = el.shadowRoot.querySelector('.empty-cell');
    expect(emptyCell.textContent.trim()).toBe('Nothing here');
  });

  it('sorts with the keyboard, with one event per action and keeping the focus', async () => {
    // The test page is narrow: without 'scroll' the grid has the card layout, without headers
    const el = await createDataGrid({ columns: sampleColumns, items: sampleItems, responsiveMode: 'scroll' });
    const details = [];
    el.addEventListener('dile-data-grid-sort', ({ detail }) => details.push([detail.field, detail.direction]));

    const previous = document.createElement('button');
    el.before(previous);
    previous.focus();
    await userEvent.tab();
    await userEvent.tab();
    const focused = el.shadowRoot.activeElement;
    expect(focused?.closest('th')).toBe(el.shadowRoot.querySelectorAll('th')[1]);
    expect(getComputedStyle(focused).outlineStyle).toBe('solid');

    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('tbody tr').textContent).toContain('Ana');
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('tbody tr').textContent).toContain('Carlos');

    expect(details).toEqual([['name', 'asc'], ['name', 'desc']]);
    expect(el.shadowRoot.activeElement).toBe(focused);
  });

  it('dispatches one sort event clicking on the text or on the rest of the header cell', async () => {
    const el = await createDataGrid({ columns: sampleColumns, items: sampleItems });
    let events = 0;
    el.addEventListener('dile-data-grid-sort', () => events++);
    const header = el.shadowRoot.querySelectorAll('th')[1];
    header.querySelector('span').click();
    expect(events).toBe(1);
    header.click();
    expect(events).toBe(2);
  });

  it('only the sortable columns get the focus and say they are not sorted', async () => {
    const el = await createDataGrid({
      columns: [{ field: 'id', header: 'ID' }, { header: 'No field', sortable: true }, { field: 'name', header: 'Name', sortable: true }],
      items: sampleItems,
    });
    const headers = [...el.shadowRoot.querySelectorAll('th')];
    expect(headers.map((header) => !!header.querySelector('button'))).toEqual([false, false, true]);
    expect(headers.map((header) => header.getAttribute('aria-sort'))).toEqual([null, null, 'none']);

    el.sortField = 'id';
    el.sortDirection = 'desc';
    await el.updateComplete;
    expect(headers.map((header) => header.getAttribute('aria-sort'))).toEqual(['descending', null, 'none']);
  });

  it('focusSortHeader() moves the focus to the header of a sortable column', async () => {
    const el = await createDataGrid({ columns: sampleColumns, items: sampleItems, selectable: true, responsiveMode: 'scroll' });
    expect(el.focusSortHeader('name')).toBe(true);
    expect(el.shadowRoot.activeElement.textContent).toContain('Name');
    expect(el.focusSortHeader('unknown')).toBe(false);
    expect(el.focusSortHeader(undefined)).toBe(false);
  });

  describe('card columns', () => {
    const columns = [{ field: 'name', header: 'Name' }, { field: 'email', header: 'Email' }];
    const items = [
      { id: 1, name: 'Carlos', email: 'a@example.com' },
      { id: 2, name: 'Ana', email: `${'long'.repeat(40)}@example.com` },
      { id: 3, name: 'Beatriz', email: 'b@example.com' },
    ];

    async function createCards({ mode, width, cardColumns, ...props }) {
      const container = document.createElement('div');
      container.style.width = `${width}px`;
      document.body.appendChild(container);
      const el = document.createElement('dile-data-grid');
      Object.assign(el, { columns, items, responsiveMode: mode, ...props });
      if (cardColumns) {
        el.style.setProperty('--dile-data-grid-card-columns', cardColumns);
      }
      container.appendChild(el);
      await el.updateComplete;
      const rects = [...el.shadowRoot.querySelectorAll('tbody tr')].map((row) => row.getBoundingClientRect());
      return { el, rects, body: el.shadowRoot.querySelector('tbody').getBoundingClientRect() };
    }

    // In auto mode there are only cards up to 600px
    for (const { mode, width } of [{ mode: 'cards', width: 900 }, { mode: 'auto', width: 500 }]) {
      it(`shows one card per row by default in ${mode} mode, with the gap only between cards`, async () => {
        const { rects, body } = await createCards({ mode, width });
        expect(rects.map((rect) => rect.width)).toEqual([width, width, width]);
        expect(rects[0].top).toBeCloseTo(body.top, 1);
        expect(rects[1].top - rects[0].bottom).toBeCloseTo(12, 1);
        expect(rects[2].top - rects[1].bottom).toBeCloseTo(12, 1);
        expect(rects[2].bottom).toBeCloseTo(body.bottom, 1);
      });

      it(`shows the selection checkbox on the left of the card in ${mode} mode`, async () => {
        const { el, rects } = await createCards({ mode, width, selectable: true });
        const checkbox = el.shadowRoot.querySelector('td.selection-cell dile-checkbox').getBoundingClientRect();
        expect(checkbox.right).toBeLessThan(rects[0].left + width / 4);
      });

      it(`shows several cards per row with --dile-data-grid-card-columns in ${mode} mode`, async () => {
        const { el, rects, body } = await createCards({ mode, width, cardColumns: 'repeat(2, 1fr)' });
        const cardWidth = (width - 12) / 2;
        rects.forEach((rect) => expect(rect.width).toBeCloseTo(cardWidth, 1));
        expect(rects[1].top).toBe(rects[0].top);
        expect(rects[1].left - rects[0].right).toBeCloseTo(12, 1);
        expect(rects[1].height).toBe(rects[0].height);
        expect(rects[2].top - rects[0].bottom).toBeCloseTo(12, 1);
        expect(rects[2].bottom).toBeCloseTo(body.bottom, 1);
        el.shadowRoot.querySelectorAll('td').forEach((td) => expect(td.scrollWidth).toBeLessThanOrEqual(td.clientWidth));
      });

      it(`shows the cardTitle column next to the checkbox, without label, in ${mode} mode`, async () => {
        const { el, rects } = await createCards({
          mode, width, selectable: true, columns: [columns[1], { ...columns[0], cardTitle: true }],
        });
        const row = el.shadowRoot.querySelector('tbody tr');
        const [checkbox, email, title] = [...row.cells].map((cell) => cell.getBoundingClientRect());
        expect(title.top).toBeCloseTo(checkbox.top, 1);
        expect(title.left).toBeCloseTo(checkbox.right, 1);
        expect(title.right).toBeCloseTo(rects[0].right - 1, 1);
        expect(email.top).toBeGreaterThanOrEqual(title.bottom - 0.5);
        expect(getComputedStyle(row.cells[2], '::before').display).toBe('none');
      });

      it(`does not give their own background to the sticky cells in ${mode} mode`, async () => {
        const { el } = await createCards({ mode, width, selectable: true, stickyFirstColumn: true, striped: true });
        el.shadowRoot.querySelectorAll('tbody td').forEach((td) => {
          expect(getComputedStyle(td).backgroundColor).toBe('rgba(0, 0, 0, 0)');
        });
      });

      it(`hides a field only in some cards with a hideOnCard function in ${mode} mode`, async () => {
        const { el } = await createCards({
          mode, width, columns: [columns[0], { ...columns[1], hideOnCard: (row) => row.id !== 1 }],
        });
        const display = [...el.shadowRoot.querySelectorAll('tbody tr')].map((row) => getComputedStyle(row.cells[1]).display);
        expect(display).toEqual(['flex', 'none', 'none']);
      });

      it(`shows the empty state with the full width in ${mode} mode`, async () => {
        const { rects } = await createCards({ mode, width, items: [], cardColumns: 'repeat(auto-fill, minmax(200px, 1fr))' });
        expect(rects.map((rect) => rect.width)).toEqual([width]);
      });
    }

    it('does not change the table layouts', async () => {
      for (const options of [{ mode: 'auto', width: 900 }, { mode: 'scroll', width: 400 }]) {
        const { el } = await createCards({
          ...options, cardColumns: 'repeat(2, 1fr)', columns: [{ ...columns[0], cardTitle: true }, { ...columns[1], hideOnCard: () => true }],
        });
        expect(getComputedStyle(el.shadowRoot.querySelector('td.hide-on-card')).display).toBe('table-cell');
        expect(getComputedStyle(el.shadowRoot.querySelector('tbody')).display).toBe('table-row-group');
        expect(getComputedStyle(el.shadowRoot.querySelector('tbody tr')).display).toBe('table-row');
      }
    });
  });
});
