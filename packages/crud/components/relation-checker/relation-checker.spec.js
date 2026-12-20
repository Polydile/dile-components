import { describe, it, expect, afterEach, vi } from 'vitest';
import './relation-checker.js';
import './relation-checker-item.js';

describe('dile-relation-checker styles', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderChecker(style = '') {
    const el = document.createElement('dile-relation-checker');
    el.label = 'Tags';
    // No endpoints: the component must not reach the network in these tests.
    el.refresh = () => {};
    el.setAttribute('style', style);
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  const title = (el) => getComputedStyle(el.shadowRoot.querySelector('h2'));

  it('uses the default title styles', async () => {
    const el = await renderChecker();
    expect(title(el).color).toBe('rgb(48, 48, 48)');
    expect(title(el).fontSize).toBe('20px');
  });

  it('uses the text color of the theme in the title', async () => {
    const el = await renderChecker('--dile-on-background-color: rgb(250, 250, 250)');
    expect(title(el).color).toBe('rgb(250, 250, 250)');
  });

  it('reads the --dile-relation-checker-* custom properties', async () => {
    const el = await renderChecker('--dile-relation-checker-title-color: rgb(255, 0, 0); --dile-relation-checker-title-font-size: 30px');
    expect(title(el).color).toBe('rgb(255, 0, 0)');
    expect(title(el).fontSize).toBe('30px');
  });

  it('still reads the old --relation-checker-* names as fallbacks', async () => {
    const el = await renderChecker('--relation-checker-title-color: rgb(0, 0, 255); --relation-checker-title-font-weight: 300');
    expect(title(el).color).toBe('rgb(0, 0, 255)');
    expect(title(el).fontWeight).toBe('300');
  });

  it('prefers the new name over the old one', async () => {
    const el = await renderChecker('--dile-relation-checker-title-color: rgb(255, 0, 0); --relation-checker-title-color: rgb(0, 0, 255)');
    expect(title(el).color).toBe('rgb(255, 0, 0)');
  });

  it('passes the checkbox size to the items, with the old name as fallback', async () => {
    const item = document.createElement('dile-relation-checker-item');
    item.item = { id: 1, label: 'One', checked: false };
    item.style.setProperty('--relation-checker-checkbox-size', '40px');
    document.body.appendChild(item);
    await item.updateComplete;
    expect(getComputedStyle(item).getPropertyValue('--dile-checkbox-size').trim()).toBe('40px');
    item.style.setProperty('--dile-relation-checker-checkbox-size', '30px');
    expect(getComputedStyle(item).getPropertyValue('--dile-checkbox-size').trim()).toBe('30px');
  });
});

describe('dile-relation-checker saving', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  const serverItems = () => [
    { id: 1, label: 'One', checked: false },
    { id: 2, label: 'Two', checked: true },
  ];

  // Every POST waits until the test resolves or rejects it.
  async function renderChecker() {
    const posts = [];
    const get = vi.fn(() => Promise.resolve({ status: 200, data: { data: serverItems() } }));
    const post = vi.fn(() => new Promise((resolve, reject) => posts.push({
      succeed: () => resolve({ status: 200, data: {} }),
      fail: (message = 'Not allowed') => reject({ response: { status: 403, data: { message } } }),
    })));
    window.axiosInstance = { get, post };
    const el = document.createElement('dile-relation-checker');
    el.endpointGet = '/get';
    el.endpointCheck = '/check';
    document.body.appendChild(el);
    await vi.waitFor(() => expect(checkboxes(el)).toHaveLength(2));
    return { el, get, post, posts };
  }

  const checkboxes = (el) => [...el.shadowRoot.querySelectorAll('dile-relation-checker-item')]
    .map(item => item.shadowRoot?.querySelector('dile-checkbox'))
    .filter(Boolean);
  const states = (el) => checkboxes(el).map(checkbox => checkbox.checked);
  const click = (el, index) => checkboxes(el)[index].shadowRoot.querySelector('[role="checkbox"]').click();
  const nextEvent = (el, name) => new Promise(resolve => el.addEventListener(name, resolve, { once: true }));

  it('reverts the checkbox and sends the server message when saving fails', async () => {
    const { el, posts, post } = await renderChecker();
    for (const [index, checked] of [[0, true], [1, false]]) {
      const error = nextEvent(el, 'relation-error-save');
      click(el, index);
      expect(checkboxes(el)[index].checked).toBe(checked);
      await vi.waitFor(() => expect(posts).toHaveLength(index + 1));
      expect(post.mock.calls[index].slice(0, 2)).toEqual(['/check', { id: index + 1, checked }]);
      posts[index].fail('Not allowed');
      expect((await error).detail).toMatchObject({ message: 'Not allowed', status: 403 });
      await vi.waitFor(() => expect(states(el)).toEqual([false, true]));
    }
  });

  it('keeps the checkbox and reloads the list when saving succeeds', async () => {
    const { el, get, posts } = await renderChecker();
    get.mockResolvedValue({ status: 200, data: { data: serverItems().map(item => ({ ...item, checked: true })) } });
    click(el, 0);
    posts[0].succeed();
    await vi.waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(states(el)).toEqual([true, true]));
  });

  it('saves one by one and reverts only the item that failed', async () => {
    const { el, posts } = await renderChecker();
    click(el, 0);
    click(el, 1);
    expect(posts).toHaveLength(1);
    posts[0].fail();
    await vi.waitFor(() => expect(posts).toHaveLength(2));
    await vi.waitFor(() => expect(states(el)).toEqual([false, false]));
    posts[1].fail();
    await vi.waitFor(() => expect(states(el)).toEqual([false, true]));
  });

  it('goes back to the last saved state when several changes of the same item fail', async () => {
    const { el, posts } = await renderChecker();
    click(el, 0);
    await el.updateComplete;
    click(el, 0);
    posts[0].fail();
    await vi.waitFor(() => expect(posts).toHaveLength(2));
    const error = nextEvent(el, 'relation-error-save');
    posts[1].fail();
    await error;
    await el.updateComplete;
    expect(el.items[0].checked).toBe(false);
    await vi.waitFor(() => expect(states(el)).toEqual([false, true]));
  });

  it('keeps the changes being saved when the list is reloaded', async () => {
    const { el } = await renderChecker();
    click(el, 0);
    const loaded = nextEvent(el, 'relation-data-recived');
    el.refresh();
    expect((await loaded).detail.items[0].checked).toBe(true);
    await el.updateComplete;
    expect(states(el)).toEqual([true, true]);
  });

  it('sends each change to the endpoint it was made for and does not revert the items of another one', async () => {
    const { el, post, posts } = await renderChecker();
    click(el, 0);
    click(el, 1);
    el.endpointCheck = '/other';
    el.items = [{ id: 1, label: 'One', checked: true }, { id: 2, label: 'Two', checked: false }];
    posts[0].fail();
    await vi.waitFor(() => expect(posts).toHaveLength(2));
    expect(post.mock.calls[1][0]).toBe('/check');
    const error = nextEvent(el, 'relation-error-save');
    posts[1].fail();
    await error;
    await el.updateComplete;
    expect(states(el)).toEqual([true, false]);
  });

  it('shows the state of the server on refresh()', async () => {
    const { el } = await renderChecker();
    checkboxes(el)[0].checked = true;
    el.refresh();
    await vi.waitFor(() => expect(states(el)).toEqual([false, true]));
  });
});
