import { describe, it, expect, afterEach } from 'vitest';
import { html, LitElement } from 'lit';
import './tree-view.js';
import { moveTreeNode, moveTreeNodeTo } from './index.js';
import { DileForm } from '../../mixins/form/index.js';

class TreeTestForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-tree-view name="category" label="Category" required expanded="docs" .items=${ITEMS}></dile-tree-view>
      <dile-tree-view name="tags" label="Tags" selection="multiple" .items=${ITEMS}></dile-tree-view>
    `;
  }
}
if (!customElements.get('tree-test-form')) {
  customElements.define('tree-test-form', TreeTestForm);
}

const ITEMS = [
  {
    value: 'docs',
    label: 'Documents',
    icon: 'lucide.folder',
    children: [
      { value: 'cv', label: 'CV.pdf' },
      { value: 'letter', label: 'Letter.docx', disabled: true },
      { value: 'archive', label: 'Archive', children: [{ value: 'old', label: 'Old.txt' }] },
    ],
  },
  { value: 'empty', label: 'Empty folder', children: [] },
  { value: 'notes', label: 'Notes.txt', badge: 'new' },
];

describe('dile-tree-view', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attrs = '', items = ITEMS) {
    document.body.innerHTML = `<dile-tree-view ${attrs}></dile-tree-view>`;
    const el = document.body.querySelector('dile-tree-view');
    if (items) el.items = items;
    await el.updateComplete;
    return el;
  }

  const treeItems = (el) => [...el.shadowRoot.querySelectorAll('[role="treeitem"]')];
  const itemByLabel = (el, label) => treeItems(el).find((li) => li.querySelector(':scope > .row .node-label').textContent === label);
  const row = (li) => li.querySelector(':scope > .row');

  function key(el, keyName) {
    const target = el.shadowRoot.activeElement || treeItems(el).find((li) => li.tabIndex === 0);
    target.dispatchEvent(new KeyboardEvent('keydown', { key: keyName, bubbles: true, composed: true, cancelable: true }));
    return el.updateComplete;
  }

  function focused(el) {
    return el.shadowRoot.activeElement?.querySelector(':scope > .row .node-label').textContent;
  }

  it('renders the tree semantics with levels, set sizes and positions', async () => {
    const el = await render('accessibleLabel="Files" expanded="docs"');
    const tree = el.shadowRoot.querySelector('[role="tree"]');
    expect(tree.getAttribute('aria-label')).toBe('Files');
    expect(el.shadowRoot.querySelector('.field-label')).toBeNull();
    const docs = itemByLabel(el, 'Documents');
    expect(docs.getAttribute('aria-level')).toBe('1');
    expect(docs.getAttribute('aria-setsize')).toBe('3');
    expect(docs.getAttribute('aria-posinset')).toBe('1');
    expect(docs.getAttribute('aria-expanded')).toBe('true');
    expect(docs.querySelector(':scope > [role="group"]')).not.toBeNull();
    const cv = itemByLabel(el, 'CV.pdf');
    expect(cv.getAttribute('aria-level')).toBe('2');
    expect(cv.hasAttribute('aria-expanded')).toBe(false);
    expect(itemByLabel(el, 'Letter.docx').getAttribute('aria-disabled')).toBe('true');
    expect(itemByLabel(el, 'Notes.txt').querySelector('.badge').textContent).toBe('new');
  });

  it('shows a visible label that names the tree, with the required indicator', async () => {
    const el = await render('label="Files" accessibleLabel="Ignored" required');
    const label = el.shadowRoot.querySelector('label.field-label');
    expect(label.textContent).toBe('Files');
    const tree = el.shadowRoot.querySelector('[role="tree"]');
    expect(tree.getAttribute('aria-labelledby')).toBe(label.id);
    expect(tree.hasAttribute('aria-label')).toBe(false);
    expect(getComputedStyle(label, '::after').content).toBe('"*"');
    label.click();
    await el.updateComplete;
    expect(el.shadowRoot.activeElement?.getAttribute('role')).toBe('treeitem');
  });

  it('distinguishes leaves from branches and shows collapsed branches closed', async () => {
    const el = await render();
    expect(treeItems(el).length).toBe(3);
    expect(itemByLabel(el, 'Documents').getAttribute('aria-expanded')).toBe('false');
    expect(itemByLabel(el, 'Empty folder').getAttribute('aria-expanded')).toBe('false');
    expect(itemByLabel(el, 'Notes.txt').hasAttribute('aria-expanded')).toBe(false);
    expect(row(itemByLabel(el, 'Notes.txt')).querySelector('.toggle dile-iconlib')).toBeNull();
  });

  it('applies the initial expanded state declared on the nodes', async () => {
    const el = await render('', [{ value: 'a', label: 'A', expanded: true, children: [{ value: 'b', label: 'B' }] }]);
    expect(el.expanded).toEqual(['a']);
    expect(itemByLabel(el, 'B')).toBeDefined();
  });

  it('keeps a single tab stop (roving tabindex)', async () => {
    const el = await render('value="notes"');
    const tabbable = treeItems(el).filter((li) => li.tabIndex === 0);
    expect(tabbable.length).toBe(1);
    expect(tabbable[0]).toBe(itemByLabel(el, 'Notes.txt'));
  });

  it('expands and collapses with the toggle and dispatches dile-tree-view-expanded-changed', async () => {
    const el = await render();
    const events = [];
    el.addEventListener('dile-tree-view-expanded-changed', (e) => events.push(e.detail));
    row(itemByLabel(el, 'Documents')).querySelector('.toggle').click();
    await el.updateComplete;
    expect(itemByLabel(el, 'CV.pdf')).toBeDefined();
    expect(events[0]).toMatchObject({ value: 'docs', expanded: true, expandedValues: ['docs'] });
    row(itemByLabel(el, 'Documents')).querySelector('.toggle').click();
    await el.updateComplete;
    expect(itemByLabel(el, 'CV.pdf')).toBeUndefined();
    expect(events[1]).toMatchObject({ value: 'docs', expanded: false });
    // The toggle does not select.
    expect(el.value).toBeUndefined();
  });

  it('selects a node on click and dispatches dile-tree-view-selection-changed', async () => {
    const el = await render();
    let detail;
    el.addEventListener('dile-tree-view-selection-changed', (e) => { detail = e.detail; });
    row(itemByLabel(el, 'Notes.txt')).click();
    await el.updateComplete;
    expect(el.value).toBe('notes');
    expect(detail.value).toBe('notes');
    expect(detail.node).toBe(ITEMS[2]);
    expect(detail.selectedNodes).toEqual([ITEMS[2]]);
    expect(itemByLabel(el, 'Notes.txt').getAttribute('aria-selected')).toBe('true');
    expect(itemByLabel(el, 'Documents').getAttribute('aria-selected')).toBe('false');
  });

  it('does not select disabled nodes', async () => {
    const el = await render('expanded="docs"');
    row(itemByLabel(el, 'Letter.docx')).click();
    await el.updateComplete;
    expect(el.value).toBeUndefined();
    expect(el.select('letter')).toBe(false);
  });

  it('supports multiple selection with aria-multiselectable', async () => {
    const el = await render('selection="multiple" value="cv" expanded="docs"');
    expect(el.shadowRoot.querySelector('[role="tree"]').getAttribute('aria-multiselectable')).toBe('true');
    expect(itemByLabel(el, 'CV.pdf').getAttribute('aria-selected')).toBe('true');
    row(itemByLabel(el, 'Notes.txt')).click();
    await el.updateComplete;
    expect(el.value).toEqual(['cv', 'notes']);
    row(itemByLabel(el, 'CV.pdf')).click();
    await el.updateComplete;
    expect(el.value).toEqual(['notes']);
    expect(el.selectedNodes).toEqual([ITEMS[2]]);
  });

  it('has no aria-selected and toggles branches on click when selection is "none"', async () => {
    const el = await render('selection="none"');
    expect(itemByLabel(el, 'Documents').hasAttribute('aria-selected')).toBe(false);
    row(itemByLabel(el, 'Documents')).click();
    await el.updateComplete;
    expect(el.expanded).toEqual(['docs']);
    expect(el.value).toBeUndefined();
  });

  it('selects and toggles a branch on click with expand-on-click', async () => {
    const el = await render('expand-on-click');
    row(itemByLabel(el, 'Documents')).click();
    await el.updateComplete;
    expect(el.value).toBe('docs');
    expect(el.expanded).toEqual(['docs']);
  });

  it('navigates with the keyboard following the APG tree pattern', async () => {
    const el = await render();
    itemByLabel(el, 'Documents').focus();
    await key(el, 'ArrowRight'); // expand
    expect(el.expanded).toEqual(['docs']);
    expect(focused(el)).toBe('Documents');
    await key(el, 'ArrowRight'); // first child
    expect(focused(el)).toBe('CV.pdf');
    await key(el, 'ArrowDown');
    expect(focused(el)).toBe('Letter.docx');
    await key(el, 'ArrowDown');
    await key(el, 'ArrowDown');
    expect(focused(el)).toBe('Empty folder');
    await key(el, 'ArrowUp');
    expect(focused(el)).toBe('Archive');
    await key(el, 'ArrowLeft'); // to parent
    expect(focused(el)).toBe('Documents');
    await key(el, 'ArrowLeft'); // collapse
    expect(el.expanded).toEqual([]);
    await key(el, 'End');
    expect(focused(el)).toBe('Notes.txt');
    await key(el, 'Home');
    expect(focused(el)).toBe('Documents');
  });

  it('selects with Enter and Space', async () => {
    const el = await render('selection="multiple"');
    itemByLabel(el, 'Notes.txt').focus();
    await key(el, 'Enter');
    expect(el.value).toEqual(['notes']);
    await key(el, ' ');
    expect(el.value).toEqual([]);
  });

  it('expands all sibling branches with "*"', async () => {
    const el = await render();
    itemByLabel(el, 'Notes.txt').focus();
    await key(el, '*');
    expect(el.expanded).toEqual(['docs', 'empty']);
  });

  it('moves the focus with type-ahead', async () => {
    const el = await render('expanded="docs"');
    itemByLabel(el, 'Documents').focus();
    await key(el, 'n');
    expect(focused(el)).toBe('Notes.txt');
    await new Promise((r) => setTimeout(r, 600));
    await key(el, 'a');
    expect(focused(el)).toBe('Archive');
  });

  it('moves the focus to the branch when a collapse hides the focused node', async () => {
    const el = await render('expanded="docs"');
    itemByLabel(el, 'CV.pdf').focus();
    el.collapse('docs');
    await el.updateComplete;
    await el.updateComplete;
    expect(focused(el)).toBe('Documents');
  });

  it('shows the empty branch text in an expanded branch without children', async () => {
    const el = await render('expanded="empty" empty-branch-text="Nothing here"');
    const empty = itemByLabel(el, 'Empty folder');
    expect(empty.getAttribute('aria-expanded')).toBe('true');
    expect(empty.querySelector('[role="group"]')).toBeNull();
    expect(empty.querySelector('.empty-branch').textContent).toBe('Nothing here');
  });

  it('translates the default empty branch text to the language of the element', async () => {
    let el = await render('expanded="empty"');
    expect(itemByLabel(el, 'Empty folder').querySelector('.empty-branch').textContent).toBe('Empty');
    el = await render('lang="es" expanded="empty"');
    expect(itemByLabel(el, 'Empty folder').querySelector('.empty-branch').textContent).toBe('Vacío');
    el = await render('lang="es" expanded="empty" empty-branch-text="Nada"');
    expect(itemByLabel(el, 'Empty folder').querySelector('.empty-branch').textContent).toBe('Nada');
    el = await render('lang="es" expanded="empty" empty-branch-text=""');
    expect(itemByLabel(el, 'Empty folder').querySelector('.empty-branch')).toBeNull();
  });

  it('shows the empty text when there are no nodes', async () => {
    const el = await render('empty-text="No files"', []);
    expect(el.shadowRoot.querySelector('[role="tree"]')).toBeNull();
    expect(el.shadowRoot.querySelector('.empty').textContent).toBe('No files');
  });

  it('loads lazy branches with loadChildren, showing a loading state', async () => {
    const el = await render('', [{ value: 'remote', label: 'Remote', lazy: true }]);
    let resolve;
    el.loadChildren = () => new Promise((r) => { resolve = r; });
    const loadEvents = [];
    el.addEventListener('dile-tree-view-load', (e) => loadEvents.push(e.detail.value));
    const remote = itemByLabel(el, 'Remote');
    expect(remote.getAttribute('aria-expanded')).toBe('false');
    el.expand('remote');
    await el.updateComplete;
    expect(loadEvents).toEqual(['remote']);
    expect(itemByLabel(el, 'Remote').getAttribute('aria-busy')).toBe('true');
    expect(row(itemByLabel(el, 'Remote')).querySelector('dile-spinner-icon')).not.toBeNull();
    resolve([{ value: 'r1', label: 'Child 1' }]);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(itemByLabel(el, 'Remote').hasAttribute('aria-busy')).toBe(false);
    expect(itemByLabel(el, 'Child 1')).toBeDefined();
    // Loaded once: collapsing and expanding again does not load again.
    el.collapse('remote');
    el.expand('remote');
    expect(loadEvents.length).toBe(1);
  });

  it('loads lazy branches through the dile-tree-view-load event and setChildren', async () => {
    const items = [{ value: 'remote', label: 'Remote', lazy: true }];
    const el = await render('', items);
    el.addEventListener('dile-tree-view-load', (e) => {
      setTimeout(() => el.setChildren(e.detail.value, [{ value: 'r1', label: 'Child 1' }]));
    });
    el.expand('remote');
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(itemByLabel(el, 'Child 1')).toBeDefined();
    // The original data is not mutated.
    expect(items[0].children).toBeUndefined();
  });

  it('collapses the branch and dispatches dile-tree-view-load-error when loading fails', async () => {
    const el = await render('', [{ value: 'remote', label: 'Remote', lazy: true }]);
    el.loadChildren = () => Promise.reject(new Error('boom'));
    let error;
    el.addEventListener('dile-tree-view-load-error', (e) => { error = e.detail.error; });
    el.expand('remote');
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(error.message).toBe('boom');
    expect(el.expanded).toEqual([]);
    expect(itemByLabel(el, 'Remote').hasAttribute('aria-busy')).toBe(false);
  });

  describe('lazy branches expanded without expand()', () => {
    const tick = () => new Promise((r) => setTimeout(r));

    function deferredLoader() {
      const calls = [];
      const loader = (node) => new Promise((resolve, reject) => calls.push({ node, resolve, reject }));
      return { calls, loader };
    }

    async function renderLazy(attrs, items, loader) {
      document.body.innerHTML = `<dile-tree-view ${attrs}></dile-tree-view>`;
      const el = document.body.querySelector('dile-tree-view');
      const loads = [];
      el.addEventListener('dile-tree-view-load', (e) => loads.push(e.detail.value));
      if (loader) el.loadChildren = loader;
      el.items = items;
      await el.updateComplete;
      await tick();
      await el.updateComplete;
      return { el, loads };
    }

    it('loads a lazy branch listed in the initial expanded attribute', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }], loader);
      expect(loads).toEqual(['remote']);
      expect(calls.length).toBe(1);
      expect(itemByLabel(el, 'Remote').getAttribute('aria-busy')).toBe('true');
      calls[0].resolve([{ value: 'r1', label: 'Child 1' }]);
      await tick();
      await el.updateComplete;
      expect(itemByLabel(el, 'Child 1')).toBeDefined();
      expect(itemByLabel(el, 'Remote').hasAttribute('aria-busy')).toBe(false);
      expect(calls.length).toBe(1);
    });

    it("loads a lazy branch with its own expanded flag", async () => {
      const { calls, loader } = deferredLoader();
      const { loads } = await renderLazy('', [{ value: 'remote', label: 'Remote', lazy: true, expanded: true }], loader);
      expect(loads).toEqual(['remote']);
      expect(calls.length).toBe(1);
    });

    it('loads a lazy markup node with the expanded attribute', async () => {
      document.body.innerHTML = `
        <dile-tree-view><dile-tree-node value="lazy" label="Lazy" lazy expanded></dile-tree-node></dile-tree-view>
      `;
      const el = document.body.querySelector('dile-tree-view');
      el.loadChildren = async () => [{ value: 'child', label: 'Child' }];
      await el.updateComplete;
      await tick();
      await tick();
      await el.updateComplete;
      expect(itemByLabel(el, 'Child')).toBeDefined();
    });

    it('loads when the expanded property changes later', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('', [{ value: 'remote', label: 'Remote', lazy: true }], loader);
      expect(loads).toEqual([]);
      el.expanded = ['remote'];
      await el.updateComplete;
      await tick();
      expect(loads).toEqual(['remote']);
      expect(calls.length).toBe(1);
    });

    it('loads a lazy node that appears inside an already expanded branch', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('expanded="docs,sub"', [{ value: 'docs', label: 'Docs', children: [] }], loader);
      expect(loads).toEqual([]);
      el.items = [{ value: 'docs', label: 'Docs', children: [{ value: 'sub', label: 'Sub', lazy: true }] }];
      await el.updateComplete;
      await tick();
      expect(loads).toEqual(['sub']);
      expect(calls.length).toBe(1);
    });

    it('does not load a lazy branch hidden inside a collapsed ancestor', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('expanded="sub"', [
        { value: 'docs', label: 'Docs', children: [{ value: 'sub', label: 'Sub', lazy: true }] },
      ], loader);
      expect(loads).toEqual([]);
      el.expand('docs');
      await el.updateComplete;
      await tick();
      expect(loads).toEqual(['sub']);
      expect(calls.length).toBe(1);
    });

    it('makes a single request while a branch loads, even after collapsing and expanding it', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }], loader);
      el.collapse('remote');
      el.expand('remote');
      el.expanded = ['remote'];
      el.items = [...el.items];
      await el.updateComplete;
      await tick();
      expect(loads).toEqual(['remote']);
      expect(calls.length).toBe(1);
      calls[0].resolve([{ value: 'r1', label: 'Child 1' }]);
      await tick();
      await el.updateComplete;
      expect(itemByLabel(el, 'Child 1')).toBeDefined();
    });

    it('collapses the branch on error and does not retry by itself', async () => {
      const { calls, loader } = deferredLoader();
      const { el, loads } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }], loader);
      let error;
      el.addEventListener('dile-tree-view-load-error', (e) => { error = e.detail.error; });
      calls[0].reject(new Error('boom'));
      await tick();
      await el.updateComplete;
      await tick();
      expect(error.message).toBe('boom');
      expect(el.expanded).toEqual([]);
      expect(itemByLabel(el, 'Remote').hasAttribute('aria-busy')).toBe(false);
      expect(loads).toEqual(['remote']);
      expect(calls.length).toBe(1);
    });

    it('dispatches dile-tree-view-load without loadChildren and loads with setChildren', async () => {
      const { el, loads } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }]);
      expect(loads).toEqual(['remote']);
      expect(itemByLabel(el, 'Remote').getAttribute('aria-busy')).toBe('true');
      el.setChildren('remote', [{ value: 'r1', label: 'Child 1' }]);
      await el.updateComplete;
      expect(itemByLabel(el, 'Child 1')).toBeDefined();
      expect(loads).toEqual(['remote']);
    });

    describe('reloadBranch()', () => {
      const loaderOf = (versions) => {
        const calls = [];
        return {
          calls,
          loader: async (node) => {
            calls.push(node.value);
            return versions[calls.length - 1];
          },
        };
      };
      const v1 = [{ value: 'r1', label: 'Child 1' }, { value: 'r2', label: 'Child 2' }];
      const v2 = [{ value: 'r2', label: 'Child 2 renamed' }, { value: 'r3', label: 'Child 3' }];

      it('loads an expanded branch again, keeping the selection and the original items', async () => {
        const items = [{ value: 'remote', label: 'Remote', lazy: true }];
        const { calls, loader } = loaderOf([v1, v2]);
        const { el, loads } = await renderLazy('expanded="remote" value="r2"', items, loader);
        expect(itemByLabel(el, 'Child 1')).toBeDefined();

        expect(el.reloadBranch('remote')).toBe(true);
        await el.updateComplete;
        await tick();
        await el.updateComplete;

        expect(calls).toEqual(['remote', 'remote']);
        expect(loads).toEqual(['remote', 'remote']);
        expect(itemByLabel(el, 'Child 1')).toBeUndefined();
        expect(itemByLabel(el, 'Child 2 renamed').getAttribute('aria-selected')).toBe('true');
        expect(el.value).toBe('r2');
        expect(items[0].children).toBeUndefined();
      });

      it('loads a collapsed branch when it is expanded again', async () => {
        const { calls, loader } = loaderOf([v1, v2]);
        const { el } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }], loader);
        el.collapse('remote');
        el.reloadBranch('remote');
        await el.updateComplete;
        await tick();
        expect(calls).toEqual(['remote']);
        el.expand('remote');
        await el.updateComplete;
        await tick();
        await el.updateComplete;
        expect(calls).toEqual(['remote', 'remote']);
        expect(itemByLabel(el, 'Child 3')).toBeDefined();
      });

      it('does nothing while the branch is loading, and returns false for nodes that are not lazy', async () => {
        const { calls, loader } = deferredLoader();
        const { el } = await renderLazy('expanded="remote"', [{ value: 'remote', label: 'Remote', lazy: true }, { value: 'leaf', label: 'Leaf' }], loader);
        expect(el.reloadBranch('remote')).toBe(true);
        await el.updateComplete;
        await tick();
        expect(calls.length).toBe(1);
        expect(el.reloadBranch('leaf')).toBe(false);
        expect(el.reloadBranch('missing')).toBe(false);
      });

      it('reloads markup branches and moves the focus of a dropped child to the branch', async () => {
        document.body.innerHTML = `
          <dile-tree-view expanded="lazy">
            <dile-tree-node value="lazy" label="Lazy" lazy loaded>
              <dile-tree-node value="old" label="Old child"></dile-tree-node>
            </dile-tree-node>
          </dile-tree-view>`;
        const el = document.body.querySelector('dile-tree-view');
        el.loadChildren = async () => [{ value: 'new', label: 'New child' }];
        await el.updateComplete;
        itemByLabel(el, 'Old child').focus();

        el.reloadBranch('lazy');
        await new Promise((r) => setTimeout(r, 20));
        await el.updateComplete;

        const branch = el.querySelector('dile-tree-node[value="lazy"]');
        expect([...branch.children].map((child) => child.getAttribute('label'))).toEqual(['New child']);
        expect(branch.hasAttribute('loaded')).toBe(true);
        expect(focused(el)).toBe('Lazy');
      });
    });
  });

  describe('loading', () => {
    it('shows a spinner and the loading text instead of the empty text', async () => {
      const el = await render('loading empty-text="No nodes"', []);
      const loading = el.shadowRoot.querySelector('[part="loading"]');
      expect(loading.getAttribute('role')).toBe('status');
      expect(loading.textContent.trim()).toBe('Loading...');
      expect(loading.querySelector('dile-spinner-icon')).not.toBe(null);
      expect(el.shadowRoot.querySelector('.empty')).toBe(null);

      el.loading = false;
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('[part="loading"]')).toBe(null);
      expect(el.shadowRoot.querySelector('.empty').textContent).toBe('No nodes');
    });

    it('keeps the nodes visible and marks the tree as busy', async () => {
      const el = await render('loading lang="es"');
      expect(el.shadowRoot.querySelector('[role="tree"]').getAttribute('aria-busy')).toBe('true');
      expect(treeItems(el).length).toBe(3);
      expect(el.shadowRoot.querySelector('[part="loading"]').textContent.trim()).toBe('Cargando...');

      el.loadingText = '';
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('[part="loading"]').textContent.trim()).toBe('');
      el.loading = false;
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('[role="tree"]').hasAttribute('aria-busy')).toBe(false);
      expect(el.hasAttribute('loading')).toBe(false);
    });
  });

  it('builds the tree from dile-tree-node child elements', async () => {
    document.body.innerHTML = `
      <dile-tree-view value="b">
        <dile-tree-node value="a" label="Alpha" expanded>
          <dile-tree-node value="b" label="Beta" badge="2"></dile-tree-node>
        </dile-tree-node>
        <dile-tree-node value="c" label="Gamma" branch></dile-tree-node>
      </dile-tree-view>
    `;
    const el = document.body.querySelector('dile-tree-view');
    await el.updateComplete;
    expect(treeItems(el).length).toBe(3);
    expect(itemByLabel(el, 'Beta').getAttribute('aria-selected')).toBe('true');
    expect(itemByLabel(el, 'Gamma').getAttribute('aria-expanded')).toBe('false');
    expect(el.getNode('b').label).toBe('Beta');

    // Markup changes are observed.
    const node = document.createElement('dile-tree-node');
    node.setAttribute('value', 'd');
    node.setAttribute('label', 'Delta');
    el.appendChild(node);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(itemByLabel(el, 'Delta')).toBeDefined();
  });

  it('ignores child elements when items is set', async () => {
    document.body.innerHTML = `
      <dile-tree-view><dile-tree-node value="x" label="Markup"></dile-tree-node></dile-tree-view>
    `;
    const el = document.body.querySelector('dile-tree-view');
    el.items = [{ value: 'y', label: 'Data' }];
    await el.updateComplete;
    expect(treeItems(el).map((li) => li.textContent.trim())).toEqual(['Data']);
  });

  it('loads lazy markup nodes with setChildren', async () => {
    document.body.innerHTML = `
      <dile-tree-view><dile-tree-node value="lazy" label="Lazy" lazy></dile-tree-node></dile-tree-view>
    `;
    const el = document.body.querySelector('dile-tree-view');
    await el.updateComplete;
    el.expand('lazy');
    el.setChildren('lazy', [{ value: 'child', label: 'Child' }]);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(itemByLabel(el, 'Child')).toBeDefined();
    expect(itemByLabel(el, 'Lazy').hasAttribute('aria-busy')).toBe(false);
  });

  it('keeps a valid tab stop when the data changes', async () => {
    const el = await render();
    itemByLabel(el, 'Notes.txt').focus();
    el.items = [{ value: 'other', label: 'Other' }];
    await el.updateComplete;
    expect(treeItems(el)[0].tabIndex).toBe(0);
  });

  it('renders complementary content with contentRenderer', async () => {
    const el = await render();
    el.contentRenderer = (node) => html`<small class="extra">${node.value}</small>`;
    await el.updateComplete;
    expect(row(itemByLabel(el, 'Notes.txt')).querySelector('.extra').textContent).toBe('notes');
  });

  describe('revealNode', () => {
    it('expands the collapsed ancestors, makes the node the tab stop and dispatches the expanded events', async () => {
      const el = await render('expanded="docs"');
      const events = [];
      el.addEventListener('dile-tree-view-expanded-changed', (e) => events.push(e.detail.value));
      expect(await el.revealNode('old')).toBe(true);
      expect(el.expanded).toEqual(['docs', 'archive']);
      expect(events).toEqual(['archive']);
      const old = itemByLabel(el, 'Old.txt');
      expect(old.tabIndex).toBe(0);
      expect(treeItems(el).filter((li) => li.tabIndex === 0).length).toBe(1);
      // The focus does not move by default.
      expect(el.shadowRoot.activeElement).toBeNull();
    });

    it('moves the focus with { focus: true }', async () => {
      const el = await render();
      await el.revealNode('old', { focus: true });
      expect(el.expanded).toEqual(['docs', 'archive']);
      expect(focused(el)).toBe('Old.txt');
    });

    it('expands disabled ancestors too', async () => {
      const el = await render('', [
        { value: 'locked', label: 'Locked', disabled: true, children: [{ value: 'inner', label: 'Inner' }] },
      ]);
      expect(el.expand('locked')).toBe(false);
      await el.revealNode('inner');
      expect(itemByLabel(el, 'Inner')).toBeDefined();
    });

    it('does nothing for a root node or an unknown value', async () => {
      const el = await render();
      const events = [];
      el.addEventListener('dile-tree-view-expanded-changed', (e) => events.push(e.detail.value));
      expect(await el.revealNode('notes')).toBe(true);
      expect(el.expanded).toEqual([]);
      expect(await el.revealNode('missing')).toBe(false);
      expect(events).toEqual([]);
    });
  });

  it('expandAll and collapseAll', async () => {
    const el = await render();
    el.expandAll();
    await el.updateComplete;
    expect(el.expanded).toEqual(['docs', 'archive', 'empty']);
    expect(itemByLabel(el, 'Old.txt')).toBeDefined();
    el.collapseAll();
    await el.updateComplete;
    expect(treeItems(el).length).toBe(3);
  });

  it('shows the full text of a truncated label as a tooltip', async () => {
    const el = await render('', [
      { value: 'long', label: 'A very long label that does not fit in the width of the tree' },
      { value: 'short', label: 'Short' },
    ]);
    el.style.width = '150px';
    await el.updateComplete;
    const [long, short] = treeItems(el).map((li) => row(li).querySelector('.node-label'));
    long.dispatchEvent(new PointerEvent('pointerenter'));
    short.dispatchEvent(new PointerEvent('pointerenter'));
    expect(long.title).toBe('A very long label that does not fit in the width of the tree');
    expect(short.hasAttribute('title')).toBe(false);

    el.style.width = '800px';
    long.dispatchEvent(new PointerEvent('pointerenter'));
    expect(long.hasAttribute('title')).toBe(false);
  });

  describe('right to left', () => {
    async function renderRtl(attrs = '') {
      document.body.innerHTML = `<div dir="rtl"><dile-tree-view ${attrs}></dile-tree-view></div>`;
      const el = document.body.querySelector('dile-tree-view');
      el.items = ITEMS;
      await el.updateComplete;
      return el;
    }

    it('swaps ArrowLeft and ArrowRight', async () => {
      const el = await renderRtl();
      treeItems(el)[0].focus();
      await key(el, 'ArrowRight');
      expect(el.expanded).toEqual([]);
      await key(el, 'ArrowLeft'); // expand
      expect(el.expanded).toEqual(['docs']);
      await key(el, 'ArrowLeft'); // first child
      expect(focused(el)).toBe('CV.pdf');
      await key(el, 'ArrowRight'); // to parent
      expect(focused(el)).toBe('Documents');
      await key(el, 'ArrowRight'); // collapse
      expect(el.expanded).toEqual([]);
    });

    it('mirrors the chevron and puts the selection bar on the right', async () => {
      const el = await renderRtl('value="notes"');
      el.style.setProperty('--dile-tree-view-selected-indicator-width', '3px');
      const chevron = row(itemByLabel(el, 'Documents')).querySelector('.toggle dile-iconlib');
      expect(getComputedStyle(chevron).transform).toBe('matrix(-1, 0, 0, 1, 0, 0)');
      expect(getComputedStyle(row(itemByLabel(el, 'Notes.txt'))).boxShadow).toMatch(/ -3px 0px 0px 0px inset$/);

      el.expanded = ['docs'];
      await el.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 250));
      expect(getComputedStyle(chevron).transform).toBe('matrix(0, 1, 1, 0, 0, 0)');
    });
  });

  describe('sortable', () => {
    const handle = (li) => row(li).querySelector('.handle');
    const centerY = (li) => {
      const rect = row(li).getBoundingClientRect();
      return rect.top + rect.height / 2;
    };
    const pointer = (target, type, clientY) => {
      target.dispatchEvent(new PointerEvent(type, {
        bubbles: true, composed: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientY,
      }));
    };
    const listen = (el) => {
      const events = [];
      el.addEventListener('dile-tree-view-reorder', (e) => events.push(e.detail));
      return events;
    };
    /** Applies the reorder events to the items, as a consumer does. */
    const applyReorders = (el) => el.addEventListener('dile-tree-view-reorder', (e) => {
      el.items = moveTreeNode(el.items, e.detail.parentValue, e.detail.from, e.detail.to);
    });
    const altKey = (el, keyName) => {
      el.shadowRoot.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
        key: keyName, altKey: true, bubbles: true, composed: true, cancelable: true,
      }));
      return el.updateComplete;
    };
    const labels = (el) => treeItems(el).map((li) => row(li).querySelector('.node-label').textContent);

    it('renders a drag handle per row only when sortable', async () => {
      const el = await render();
      expect(el.shadowRoot.querySelector('[part="handle"]')).toBeNull();
      el.sortable = true;
      await el.updateComplete;
      expect(el.hasAttribute('sortable')).toBe(true);
      expect(handle(itemByLabel(el, 'Documents')).getAttribute('part')).toBe('handle');
      expect(handle(itemByLabel(el, 'Documents')).getAttribute('aria-hidden')).toBe('true');
    });

    it('drags a root node to a new position and dispatches dile-tree-view-reorder', async () => {
      const el = await render('sortable');
      const events = listen(el);
      const notes = itemByLabel(el, 'Notes.txt');
      pointer(handle(notes), 'pointerdown', centerY(notes));
      pointer(el, 'pointermove', centerY(itemByLabel(el, 'Documents')) - 5);
      expect(notes.classList.contains('dragging')).toBe(true);
      expect(el.shadowRoot.querySelector('.drop-indicator').hidden).toBe(false);
      pointer(el, 'pointerup', centerY(itemByLabel(el, 'Documents')) - 5);
      expect(events).toEqual([{
        value: 'notes', node: ITEMS[2], parentValue: null, parentNode: null, from: 2, to: 0,
      }]);
      expect(notes.classList.contains('dragging')).toBe(false);
      expect(el.shadowRoot.querySelector('.drop-indicator').hidden).toBe(true);
    });

    it('drags a nested node among its siblings and the consumer updates the items', async () => {
      const el = await render('sortable expanded="docs"');
      applyReorders(el);
      const events = listen(el);
      const cv = itemByLabel(el, 'CV.pdf');
      pointer(handle(cv), 'pointerdown', centerY(cv));
      pointer(el, 'pointermove', centerY(itemByLabel(el, 'Archive')) + 5);
      pointer(el, 'pointerup', centerY(itemByLabel(el, 'Archive')) + 5);
      await el.updateComplete;
      expect(events.map(({ value, parentValue, from, to }) => ({ value, parentValue, from, to })))
        .toEqual([{ value: 'cv', parentValue: 'docs', from: 0, to: 2 }]);
      expect(labels(el)).toEqual(['Documents', 'Letter.docx', 'Archive', 'CV.pdf', 'Empty folder', 'Notes.txt']);
    });

    it('does not start a drag, select or reorder on a click on the handle', async () => {
      const el = await render('sortable');
      const events = listen(el);
      const docs = itemByLabel(el, 'Documents');
      pointer(handle(docs), 'pointerdown', centerY(docs));
      pointer(el, 'pointermove', centerY(docs) + 2);
      expect(docs.classList.contains('dragging')).toBe(false);
      pointer(el, 'pointerup', centerY(docs) + 2);
      handle(docs).click();
      await el.updateComplete;
      expect(events).toEqual([]);
      expect(el.value).toBeUndefined();
    });

    it('dispatches nothing when the drag is cancelled or dropped in place', async () => {
      const el = await render('sortable');
      const events = listen(el);
      const docs = itemByLabel(el, 'Documents');
      pointer(handle(docs), 'pointerdown', centerY(docs));
      pointer(el, 'pointermove', centerY(itemByLabel(el, 'Notes.txt')) + 5);
      pointer(el, 'pointercancel', centerY(itemByLabel(el, 'Notes.txt')) + 5);
      pointer(handle(docs), 'pointerdown', centerY(docs));
      pointer(el, 'pointermove', centerY(docs) + 8);
      pointer(el, 'pointerup', centerY(docs) + 8);
      expect(events).toEqual([]);
      expect(docs.classList.contains('dragging')).toBe(false);
    });

    it('moves the focused node with Alt+arrows, keeps the focus on it and announces the move', async () => {
      const el = await render('sortable expanded="docs" value="cv"');
      applyReorders(el);
      const events = listen(el);
      itemByLabel(el, 'CV.pdf').focus();
      await altKey(el, 'ArrowDown');
      await el.updateComplete;
      expect(events.map(({ value, from, to }) => ({ value, from, to }))).toEqual([{ value: 'cv', from: 0, to: 1 }]);
      expect(labels(el).slice(0, 4)).toEqual(['Documents', 'Letter.docx', 'CV.pdf', 'Archive']);
      expect(focused(el)).toBe('CV.pdf');
      expect(el.value).toBe('cv');
      expect(el.expanded).toEqual(['docs']);
      expect(el.shadowRoot.querySelector('[aria-live]').textContent.trim()).toBe('CV.pdf, position 2 of 3 in Documents');
      await altKey(el, 'ArrowUp');
      await altKey(el, 'ArrowUp');
      await el.updateComplete;
      expect(events.length).toBe(2);
      expect(labels(el).slice(0, 4)).toEqual(['Documents', 'CV.pdf', 'Letter.docx', 'Archive']);
    });

    it('uses a custom reorderMessage', async () => {
      const el = await render('sortable');
      el.reorderMessage = ({ label, position, size }) => `${label}: ${position}/${size}`;
      itemByLabel(el, 'Documents').focus();
      await altKey(el, 'ArrowDown');
      expect(el.shadowRoot.querySelector('[aria-live]').textContent.trim()).toBe('Documents: 2/3');
    });

    it('respects canMove and the disabled tree', async () => {
      const el = await render('sortable');
      el.canMove = (node, parentNode) => node.value !== 'docs' && parentNode === null;
      await el.updateComplete;
      const events = listen(el);
      expect(handle(itemByLabel(el, 'Documents')).hasAttribute('part')).toBe(false);
      itemByLabel(el, 'Documents').focus();
      await altKey(el, 'ArrowDown');
      expect(events).toEqual([]);
      el.disabled = true;
      await el.updateComplete;
      expect(handle(itemByLabel(el, 'Notes.txt')).hasAttribute('part')).toBe(false);
    });

    describe('sortable-mode="tree"', () => {
      const rowRect = (li) => row(li).getBoundingClientRect();
      const toggleLeft = (li) => row(li).querySelector('.toggle').getBoundingClientRect().left;
      const pointerXY = (target, type, clientX, clientY) => {
        target.dispatchEvent(new PointerEvent(type, {
          bubbles: true, composed: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX, clientY,
        }));
      };
      /** Drags the node with `label` and drops it at (x, y), given as functions of the tree after the drag starts. */
      const drag = async (el, label, at, { drop = true } = {}) => {
        const li = itemByLabel(el, label);
        const start = rowRect(li);
        pointerXY(handle(li), 'pointerdown', start.left + 5, centerY(li));
        pointerXY(el, 'pointermove', start.left + 5, centerY(li) + 10);
        const { x, y } = at();
        pointerXY(el, 'pointermove', x, y);
        if (drop) pointerXY(el, 'pointerup', x, y);
        await el.updateComplete;
      };
      const listenMoves = (el) => {
        const events = [];
        el.addEventListener('dile-tree-view-move', (e) => events.push(e.detail));
        return events;
      };
      const applyMoves = (el) => el.addEventListener('dile-tree-view-move', (e) => {
        el.items = moveTreeNodeTo(el.items, e.detail.value, e.detail.toParentValue, e.detail.toIndex);
      });
      const short = ({ value, fromParentValue, fromIndex, toParentValue, toIndex }) =>
        ({ value, fromParentValue, fromIndex, toParentValue, toIndex });
      const middleOf = (el, label) => () => {
        const rect = rowRect(itemByLabel(el, label));
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      const topOf = (el, label) => () => {
        const rect = rowRect(itemByLabel(el, label));
        return { x: rect.left + rect.width / 2, y: rect.top + 2 };
      };
      const bottomOf = (el, label, x) => () => {
        const rect = rowRect(itemByLabel(el, label));
        return { x: x(), y: rect.bottom - 2 };
      };

      it('drops a node inside a branch, highlighting it, and expands the branch', async () => {
        const el = await render('sortable sortable-mode="tree"');
        const events = listenMoves(el);
        const reorders = listen(el);
        await drag(el, 'Notes.txt', middleOf(el, 'Empty folder'), { drop: false });
        expect(itemByLabel(el, 'Empty folder').classList.contains('drop-target')).toBe(true);
        pointerXY(el, 'pointerup', 0, middleOf(el, 'Empty folder')().y);
        await el.updateComplete;
        expect(events.map(short)).toEqual([
          { value: 'notes', fromParentValue: null, fromIndex: 2, toParentValue: 'empty', toIndex: 0 },
        ]);
        expect(events[0].toParentNode).toBe(ITEMS[1]);
        expect(reorders).toEqual([]);
        expect(el.expanded).toContain('empty');
        expect(itemByLabel(el, 'Empty folder').classList.contains('drop-target')).toBe(false);
      });

      it('moves a nested node to the root level, before a node', async () => {
        const el = await render('sortable sortable-mode="tree" expanded="docs"');
        applyMoves(el);
        const events = listenMoves(el);
        await drag(el, 'CV.pdf', topOf(el, 'Notes.txt'));
        expect(events.map(short)).toEqual([
          { value: 'cv', fromParentValue: 'docs', fromIndex: 0, toParentValue: null, toIndex: 2 },
        ]);
        expect(labels(el)).toEqual(['Documents', 'Letter.docx', 'Archive', 'Empty folder', 'CV.pdf', 'Notes.txt']);
      });

      it('chooses the level with the pointer x after the last row of nested branches', async () => {
        const el = await render('sortable sortable-mode="tree" expanded="docs,archive"');
        const events = listenMoves(el);
        const docsLeft = () => toggleLeft(itemByLabel(el, 'Documents')) + 2;
        const oldLeft = () => toggleLeft(itemByLabel(el, 'Old.txt')) + 2;
        const archiveLeft = () => toggleLeft(itemByLabel(el, 'Archive')) + 2;
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', oldLeft));
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', archiveLeft));
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', docsLeft));
        expect(events.map(({ toParentValue, toIndex }) => ({ toParentValue, toIndex }))).toEqual([
          { toParentValue: 'archive', toIndex: 1 },
          { toParentValue: 'docs', toIndex: 3 },
          { toParentValue: null, toIndex: 1 },
        ]);
      });

      it('chooses the level with the pointer x in right to left', async () => {
        document.body.innerHTML = '<div dir="rtl"><dile-tree-view sortable sortable-mode="tree" expanded="docs,archive"></dile-tree-view></div>';
        const el = document.body.querySelector('dile-tree-view');
        el.items = ITEMS;
        await el.updateComplete;
        const events = listenMoves(el);
        const toggleRight = (label) => () => row(itemByLabel(el, label)).querySelector('.toggle').getBoundingClientRect().right - 2;
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', toggleRight('Old.txt')));
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', toggleRight('Archive')));
        await drag(el, 'Notes.txt', bottomOf(el, 'Old.txt', toggleRight('Documents')));
        expect(events.map(({ toParentValue, toIndex }) => ({ toParentValue, toIndex }))).toEqual([
          { toParentValue: 'archive', toIndex: 1 },
          { toParentValue: 'docs', toIndex: 3 },
          { toParentValue: null, toIndex: 1 },
        ]);
      });

      it('swaps Alt+ArrowLeft and Alt+ArrowRight in right to left', async () => {
        document.body.innerHTML = '<div dir="rtl"><dile-tree-view sortable sortable-mode="tree"></dile-tree-view></div>';
        const el = document.body.querySelector('dile-tree-view');
        el.items = ITEMS;
        await el.updateComplete;
        const events = listenMoves(el);
        itemByLabel(el, 'Empty folder').focus();
        await altKey(el, 'ArrowRight');
        expect(events).toEqual([]);
        await altKey(el, 'ArrowLeft');
        expect(events.map(short)).toEqual([
          { value: 'empty', fromParentValue: null, fromIndex: 1, toParentValue: 'docs', toIndex: 3 },
        ]);
      });

      it('never drops a node inside its own subtree', async () => {
        const el = await render('sortable sortable-mode="tree" expanded="docs,archive"');
        const events = listenMoves(el);
        await drag(el, 'Documents', middleOf(el, 'Archive'), { drop: false });
        expect(itemByLabel(el, 'Archive').classList.contains('drop-target')).toBe(false);
        expect(el.shadowRoot.querySelector('.drop-indicator').hidden).toBe(true);
        expect(el.hasAttribute('data-no-drop')).toBe(true);
        pointerXY(el, 'pointerup', 0, middleOf(el, 'Archive')().y);
        await drag(el, 'Documents', middleOf(el, 'Old.txt'));
        expect(events).toEqual([]);
        expect(el.hasAttribute('data-no-drop')).toBe(false);
      });

      it('does not drop inside leaves and respects canDrop', async () => {
        const el = await render('sortable sortable-mode="tree" expanded="docs"');
        const events = listenMoves(el);
        el.canDrop = (node, parentNode) => parentNode?.value !== 'empty';
        await drag(el, 'CV.pdf', middleOf(el, 'Empty folder'));
        await drag(el, 'Archive', middleOf(el, 'Notes.txt'), { drop: false });
        expect(itemByLabel(el, 'Notes.txt').classList.contains('drop-target')).toBe(false);
        pointerXY(el, 'pointerup', 0, 0);
        expect(events.map(({ toParentValue }) => toParentValue)).toEqual([null]);
      });

      it('expands a collapsed branch that stays under the pointer', async () => {
        const el = await render('sortable sortable-mode="tree"');
        await drag(el, 'Notes.txt', middleOf(el, 'Documents'), { drop: false });
        expect(el.expanded).toEqual([]);
        await new Promise((resolve) => setTimeout(resolve, 800));
        expect(el.expanded).toEqual(['docs']);
        pointerXY(el, 'pointercancel', 0, 0);
      });

      it('moves with Alt+arrows into the previous branch and out of the parent', async () => {
        const el = await render('sortable sortable-mode="tree" expanded="docs"');
        applyMoves(el);
        const events = listenMoves(el);
        itemByLabel(el, 'Empty folder').focus();
        await altKey(el, 'ArrowRight');
        await el.updateComplete;
        expect(events.map(short)).toEqual([
          { value: 'empty', fromParentValue: null, fromIndex: 1, toParentValue: 'docs', toIndex: 3 },
        ]);
        expect(focused(el)).toBe('Empty folder');
        expect(el.shadowRoot.querySelector('[aria-live]').textContent.trim()).toBe('Empty folder, position 4 of 4 in Documents');
        itemByLabel(el, 'CV.pdf').focus();
        await altKey(el, 'ArrowLeft');
        await el.updateComplete;
        expect(events.map(short)[1]).toEqual({ value: 'cv', fromParentValue: 'docs', fromIndex: 0, toParentValue: null, toIndex: 1 });
        expect(labels(el)).toEqual(['Documents', 'Letter.docx', 'Archive', 'Empty folder', 'CV.pdf', 'Notes.txt']);
        expect(focused(el)).toBe('CV.pdf');
        // Alt+Up / Alt+Down move among the siblings, with the move event.
        await altKey(el, 'ArrowDown');
        expect(events.map(short)[2]).toEqual({ value: 'cv', fromParentValue: null, fromIndex: 1, toParentValue: null, toIndex: 2 });
        // Alt+Right does nothing after a leaf, Alt+Left nothing at the root.
        itemByLabel(el, 'Documents').focus();
        await altKey(el, 'ArrowLeft');
        expect(events.length).toBe(3);
      });
    });

    it('keeps Alt+arrows as plain navigation without sortable', async () => {
      const el = await render();
      const events = listen(el);
      itemByLabel(el, 'Documents').focus();
      await altKey(el, 'ArrowDown');
      expect(events).toEqual([]);
      expect(focused(el)).toBe('Empty folder');
    });
  });
});

describe('dile-tree-view as a form field', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInForm(attrs = '') {
    document.body.innerHTML = `<form><fieldset><dile-tree-view ${attrs}></dile-tree-view></fieldset><button type="reset">Reset</button></form>`;
    const form = document.body.querySelector('form');
    const el = form.querySelector('dile-tree-view');
    el.items = ITEMS;
    await el.updateComplete;
    return { form, el };
  }

  const rowOf = (el, label) => [...el.shadowRoot.querySelectorAll('[role="treeitem"]')]
    .find((li) => li.querySelector(':scope > .row .node-label').textContent === label)
    .querySelector(':scope > .row');

  it('sends the selected value in single mode', async () => {
    const { form, el } = await renderInForm('name="file" value="notes"');
    expect(new FormData(form).getAll('file')).toEqual(['notes']);
    rowOf(el, 'Documents').click();
    await el.updateComplete;
    expect(new FormData(form).getAll('file')).toEqual(['docs']);
  });

  it('sends one entry per selected value in multiple mode', async () => {
    const { form, el } = await renderInForm('name="files" selection="multiple" value="cv,notes" expanded="docs"');
    expect(new FormData(form).getAll('files')).toEqual(['cv', 'notes']);
    el.select('docs');
    await el.updateComplete;
    expect(new FormData(form).getAll('files')).toEqual(['cv', 'notes', 'docs']);
    el.value = [];
    await el.updateComplete;
    expect(new FormData(form).has('files')).toBe(false);
  });

  it('sends nothing without a value, without a name or with selection="none"', async () => {
    const { form, el } = await renderInForm('name="file"');
    expect(new FormData(form).has('file')).toBe(false);
    el.value = 'notes';
    el.selection = 'none';
    await el.updateComplete;
    expect(new FormData(form).has('file')).toBe(false);
    el.selection = 'single';
    el.name = undefined;
    await el.updateComplete;
    expect([...new FormData(form).keys()]).toEqual([]);
  });

  it('dispatches element-changed with the name and value when the value changes after the first render', async () => {
    const { el } = await renderInForm('name="file" value="notes"');
    const events = [];
    el.addEventListener('element-changed', (e) => events.push(e.detail));
    rowOf(el, 'Documents').click();
    await el.updateComplete;
    el.value = 'notes';
    await el.updateComplete;
    expect(events).toEqual([{ name: 'file', value: 'docs' }, { name: 'file', value: 'notes' }]);
  });

  it('restores the initial value on form reset', async () => {
    const { form, el } = await renderInForm('name="files" selection="multiple" value="notes"');
    el.select('docs');
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('notes');
    expect(new FormData(form).getAll('files')).toEqual(['notes']);
  });

  it('is disabled by a disabled fieldset: not sent, not interactive', async () => {
    const { form, el } = await renderInForm('name="file" value="notes"');
    form.querySelector('fieldset').disabled = true;
    await el.updateComplete;
    expect(el.isDisabled).toBe(true);
    expect(el.matches(':disabled')).toBe(true);
    expect(new FormData(form).has('file')).toBe(false);
    rowOf(el, 'Documents').click();
    await el.updateComplete;
    expect(el.value).toBe('notes');
    expect(el.shadowRoot.querySelector('[role="tree"]').getAttribute('aria-disabled')).toBe('true');
    form.querySelector('fieldset').disabled = false;
    await el.updateComplete;
    expect(el.isDisabled).toBe(false);
    expect(new FormData(form).getAll('file')).toEqual(['notes']);
  });

  it('isEmpty() is true without a selected node and required sets valueMissing', async () => {
    const { form, el } = await renderInForm('name="file" required selection="multiple"');
    expect(el.isEmpty()).toBe(true);
    expect(el.shadowRoot.querySelector('[role="tree"]').getAttribute('aria-required')).toBe('true');
    expect(el.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    el.value = ['notes'];
    await el.updateComplete;
    expect(el.isEmpty()).toBe(false);
    expect(el.validity.valid).toBe(true);
    el.value = [];
    await el.updateComplete;
    expect(el.isEmpty()).toBe(true);
    // Fields report, the form shows: the tree does not set its own error
    expect(el.errored).toBe(false);
    expect(el.message).toBe('');
  });

  it('shows the message and the error state', async () => {
    const { el } = await renderInForm('name="file"');
    el.message = 'Pick a file';
    el.errored = true;
    await el.updateComplete;
    const tree = el.shadowRoot.querySelector('[role="tree"]');
    const message = el.shadowRoot.querySelector('dile-input-message');
    expect(message.message).toBe('Pick a file');
    expect(message.errored).toBe(true);
    expect(tree.getAttribute('aria-invalid')).toBe('true');
    expect(tree.getAttribute('aria-describedby')).toBe(message.id);
    expect(el.shadowRoot.querySelector('.container').classList.contains('errored')).toBe(true);
  });

  it('clears the error when the user selects a node with hideErrorOnInput', async () => {
    const { el } = await renderInForm('name="file" hideErrorOnInput');
    el.errored = true;
    el.message = 'Pick a file';
    await el.updateComplete;
    rowOf(el, 'Notes.txt').click();
    await el.updateComplete;
    expect(el.errored).toBe(false);
    expect(el.message).toBe('');
    expect(el.shadowRoot.querySelector('dile-input-message')).toBeNull();
  });

  describe('inside a DileForm', () => {
    async function renderDileForm() {
      document.body.innerHTML = '<tree-test-form></tree-test-form>';
      const form = document.body.querySelector('tree-test-form');
      await form.updateComplete;
      const [category, tags] = form.shadowRoot.querySelectorAll('dile-tree-view');
      await category.updateComplete;
      await tags.updateComplete;
      return { form, category, tags };
    }

    it('gets and sets the data of the trees', async () => {
      const { form, category, tags } = await renderDileForm();
      await form.setData({ category: 'cv', tags: ['notes', 'empty'] });
      await category.updateComplete;
      expect(category.selectedNodes.map((node) => node.value)).toEqual(['cv']);
      expect(form.getData()).toEqual({ category: 'cv', tags: ['notes', 'empty'] });
      await form.setData({ category: null, tags: null });
      await tags.updateComplete;
      expect(category.isEmpty()).toBe(true);
      expect(tags.value).toEqual([]);
    });

    it('validates required and the form shows the error in the tree', async () => {
      const { form, category } = await renderDileForm();
      let result = await form.validate({ focus: false });
      expect(result.valid).toBe(false);
      expect(Object.keys(result.errors)).toEqual(['category']);
      await category.updateComplete;
      expect(category.errored).toBe(true);
      expect(category.message).toBe(result.errors.category);
      expect(category.shadowRoot.querySelector('dile-input-message').errored).toBe(true);
      category.select('notes');
      await category.updateComplete;
      result = await form.validate({ focus: false });
      expect(result.valid).toBe(true);
      await category.updateComplete;
      expect(category.errored).toBe(false);
    });

    it('focuses the tree when it is the first invalid field', async () => {
      const { form, category } = await renderDileForm();
      await form.validate();
      expect(category.shadowRoot.activeElement?.getAttribute('role')).toBe('treeitem');
    });

    it('shows server errors with showErrors()', async () => {
      const { form, tags } = await renderDileForm();
      form.showErrors({ tags: ['Too many tags'] });
      await tags.updateComplete;
      expect(tags.errored).toBe(true);
      expect(tags.message).toBe('Too many tags');
    });
  });
});

describe('moveTreeNodeTo', () => {
  it('moves a node to another parent and level, copying only the changed paths', () => {
    const intoEmpty = moveTreeNodeTo(ITEMS, 'cv', 'empty', 0);
    expect(intoEmpty[0].children.map((node) => node.value)).toEqual(['letter', 'archive']);
    expect(intoEmpty[1].children.map((node) => node.value)).toEqual(['cv']);
    expect(intoEmpty[2]).toBe(ITEMS[2]);
    expect(ITEMS[0].children.length).toBe(3);
    const toRoot = moveTreeNodeTo(ITEMS, 'old', null, 1);
    expect(toRoot.map((node) => node.value)).toEqual(['docs', 'old', 'empty', 'notes']);
    expect(toRoot[0].children[2].children).toEqual([]);
    const sameParent = moveTreeNodeTo(ITEMS, 'cv', 'docs', 2);
    expect(sameParent[0].children.map((node) => node.value)).toEqual(['letter', 'archive', 'cv']);
  });

  it('returns the same items for impossible moves', () => {
    expect(moveTreeNodeTo(ITEMS, 'docs', 'archive', 0)).toBe(ITEMS);
    expect(moveTreeNodeTo(ITEMS, 'docs', 'docs', 0)).toBe(ITEMS);
    expect(moveTreeNodeTo(ITEMS, 'cv', 'notes', 0)).toBe(ITEMS);
    expect(moveTreeNodeTo(ITEMS, 'missing', null, 0)).toBe(ITEMS);
  });
});

describe('moveTreeNode', () => {
  it('moves root nodes and nested nodes, copying only the changed path', () => {
    const roots = moveTreeNode(ITEMS, null, 2, 0);
    expect(roots.map((node) => node.value)).toEqual(['notes', 'docs', 'empty']);
    const nested = moveTreeNode(ITEMS, 'docs', 0, 2);
    expect(nested[0].children.map((node) => node.value)).toEqual(['letter', 'archive', 'cv']);
    expect(nested[0]).not.toBe(ITEMS[0]);
    expect(nested[1]).toBe(ITEMS[1]);
    expect(ITEMS[0].children[0].value).toBe('cv');
    const deep = moveTreeNode([{ value: 1, children: [{ value: 2, children: ['a', 'b'] }] }], 2, 0, 1);
    expect(deep[0].children[0].children).toEqual(['b', 'a']);
    expect(moveTreeNode(ITEMS, 'missing', 0, 1)).toBe(ITEMS);
  });
});
