import { describe, it, expect, afterEach, vi } from 'vitest';
import './pages.js';
import '../tabs/tabs.js';

describe('dile-pages', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderPages(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-pages');
    await el.updateComplete;
    return el;
  }

  it('shows only the selected page', async () => {
    const el = await renderPages(`
      <dile-pages selected="1">
        <div>Page 0</div>
        <div>Page 1</div>
      </dile-pages>
    `);

    const [page0, page1] = el.children;
    expect(page0.style.display).toBe('none');
    expect(page1.style.display).toBe('block');
  });

  it('hides the previous page and shows the new one when selected changes', async () => {
    const el = await renderPages(`
      <dile-pages selected="0">
        <div>Page 0</div>
        <div>Page 1</div>
      </dile-pages>
    `);

    el.selected = 1;
    await el.updateComplete;

    const [page0, page1] = el.children;
    expect(page0.style.display).toBe('none');
    expect(page1.style.display).toBe('block');
  });

  describe('pages added or removed later', () => {
    // slotchange is dispatched in a microtask
    const slotChanged = () => new Promise((resolve) => setTimeout(resolve));
    const visiblePages = (el) => [...el.children]
      .filter((page) => page.style.display !== 'none')
      .map((page) => page.textContent);

    function createPage(text, name) {
      const page = document.createElement('div');
      page.textContent = text;
      if (name) {
        page.setAttribute('name', name);
      }
      return page;
    }

    it('hides a new page and keeps the current one visible', async () => {
      const el = await renderPages('<dile-pages selected="0"><div>Page 0</div></dile-pages>');
      await vi.waitFor(() => expect(el.children[0].style.opacity).toBe('1'));
      el.append(createPage('Page 1'));
      await slotChanged();

      expect(visiblePages(el)).toEqual(['Page 0']);
      expect(el.children[0].style.opacity).toBe('1');

      el.selected = 1;
      await el.updateComplete;
      expect(visiblePages(el)).toEqual(['Page 1']);
    });

    it('shows a new page that is already selected', async () => {
      const el = await renderPages('<dile-pages attrForSelected="name" selected="b"><div name="a">A</div></dile-pages>');
      expect(visiblePages(el)).toEqual([]);

      el.append(createPage('B', 'b'));
      await slotChanged();
      expect(visiblePages(el)).toEqual(['B']);
      await vi.waitFor(() => expect(el.children[1].style.opacity).toBe('1'));
    });

    it('shows the right page when it is added and selected at the same time', async () => {
      const el = await renderPages('<dile-pages attrForSelected="name" selected="a"><div name="a">A</div></dile-pages>');
      el.selected = 'b';
      el.prepend(createPage('B', 'b'));
      await slotChanged();
      expect(visiblePages(el)).toEqual(['B']);
    });

    it('keeps the current page when another one is inserted before, with attrForSelected', async () => {
      const el = await renderPages('<dile-pages attrForSelected="name" selected="a"><div name="a">A</div></dile-pages>');
      el.prepend(createPage('B', 'b'));
      await slotChanged();
      expect(visiblePages(el)).toEqual(['A']);
    });

    it('shows the page in the selected index when another one is inserted before', async () => {
      const el = await renderPages('<dile-pages selected="0"><div>Old</div></dile-pages>');
      el.prepend(createPage('New'));
      await slotChanged();
      expect(visiblePages(el)).toEqual(['New']);
    });

    it('shows the page in the selected index when a previous one is removed', async () => {
      const el = await renderPages('<dile-pages selected="1"><div>0</div><div>1</div><div>2</div></dile-pages>');
      el.children[0].remove();
      await slotChanged();
      expect(visiblePages(el)).toEqual(['2']);
    });

    it('registers the pages added before the first render', async () => {
      const el = document.createElement('dile-pages');
      el.selected = 1;
      el.append(createPage('0'), createPage('1'));
      document.body.append(el);
      await el.updateComplete;
      await slotChanged();
      expect(visiblePages(el)).toEqual(['1']);
    });

    it('shows the selected page after initializeExternalPages()', async () => {
      const el = await renderPages('<dile-pages selected="1"><div>0</div><div>1</div></dile-pages>');
      el.initializeExternalPages('<div>New 0</div><div>New 1</div>');
      expect(visiblePages(el)).toEqual(['New 1']);
    });

    it('links the new pages with their tabs and unlinks the removed ones', async () => {
      document.body.innerHTML = `
        <dile-tabs selectorId="dynamic" attrForSelected="name" selected="a">
          <dile-tab name="a">A</dile-tab>
          <dile-tab name="b">B</dile-tab>
        </dile-tabs>
        <dile-pages tabpanels selectorId="dynamic" attrForSelected="name" selected="a"><div name="a">A</div></dile-pages>
      `;
      const el = document.querySelector('dile-pages');
      const [tabA, tabB] = document.querySelectorAll('dile-tab');
      await el.updateComplete;
      await el._linkTabsWhenReady();
      expect(tabB.controlsElement).toBeUndefined();

      const pageB = createPage('B', 'b');
      el.append(pageB);
      await slotChanged();
      expect(pageB.getAttribute('role')).toBe('tabpanel');
      expect(pageB.getAttribute('aria-labelledby')).toBe(tabB.id);
      expect(tabB.controlsElement).toBe(pageB);
      expect(tabA.controlsElement).toBe(el.children[0]);

      pageB.remove();
      await slotChanged();
      expect(pageB.hasAttribute('role')).toBe(false);
      expect(tabB.controlsElement).toBeUndefined();
    });
  });

  describe('tabpanels mode', () => {
    async function renderTabsAndPages(html) {
      document.body.innerHTML = html;
      const tabs = document.querySelector('dile-tabs');
      const pages = document.querySelector('dile-pages');
      await tabs.updateComplete;
      await pages.updateComplete;
      await pages._linkTabsWhenReady();
      return { tabs, pages };
    }

    it('does not add tab panel semantics by default', async () => {
      const el = await renderPages(`
        <dile-pages>
          <div>Page 0</div>
        </dile-pages>
      `);
      expect(el.children[0].hasAttribute('role')).toBe(false);
    });

    it('marks every page as a tabpanel with an id', async () => {
      const el = await renderPages(`
        <dile-pages tabpanels>
          <div>Page 0</div>
          <div id="custom">Page 1</div>
        </dile-pages>
      `);
      const [page0, page1] = el.children;
      expect(page0.getAttribute('role')).toBe('tabpanel');
      expect(page0.id).not.toBe('');
      expect(page1.id).toBe('custom');
    });

    it('links pages and tabs by index', async () => {
      const { tabs, pages } = await renderTabsAndPages(`
        <dile-tabs selectorId="sel1" selected="0">
          <dile-tab>One</dile-tab>
          <dile-tab>Two</dile-tab>
        </dile-tabs>
        <dile-pages tabpanels selectorId="sel1" selected="0">
          <div>Page 0</div>
          <div>Page 1</div>
        </dile-pages>
      `);
      const tabItems = tabs.querySelectorAll('dile-tab');
      [...pages.children].forEach((page, index) => {
        expect(page.getAttribute('aria-labelledby')).toBe(tabItems[index].id);
        expect(tabItems[index].controlsElement).toBe(page);
      });
      await tabItems[1].updateComplete;
      const inner = tabItems[1].shadowRoot.querySelector('[role="tab"]');
      expect(inner.ariaControlsElements).toEqual([pages.children[1]]);
    });

    it('links pages and tabs by attrForSelected', async () => {
      const { tabs, pages } = await renderTabsAndPages(`
        <dile-tabs selectorId="sel2" attrForSelected="name" selected="b">
          <dile-tab name="a" id="tab-a">A</dile-tab>
          <dile-tab name="b" id="tab-b">B</dile-tab>
        </dile-tabs>
        <dile-pages tabpanels selectorId="sel2" attrForSelected="name" selected="b">
          <div name="b">Page B</div>
          <div name="a">Page A</div>
        </dile-pages>
      `);
      const [pageB, pageA] = pages.children;
      expect(pageB.getAttribute('aria-labelledby')).toBe('tab-b');
      expect(pageA.getAttribute('aria-labelledby')).toBe('tab-a');
      expect(tabs.querySelector('#tab-a').controlsElement).toBe(pageA);
    });

    it('removes the semantics when tabpanels is disabled', async () => {
      const { tabs, pages } = await renderTabsAndPages(`
        <dile-tabs selectorId="sel3">
          <dile-tab>One</dile-tab>
        </dile-tabs>
        <dile-pages tabpanels selectorId="sel3">
          <div>Page 0</div>
        </dile-pages>
      `);
      pages.tabpanels = false;
      await pages.updateComplete;
      const page = pages.children[0];
      expect(page.hasAttribute('role')).toBe(false);
      expect(page.hasAttribute('aria-labelledby')).toBe(false);
      expect(tabs.querySelector('dile-tab').controlsElement).toBe(undefined);
    });
  });
});
