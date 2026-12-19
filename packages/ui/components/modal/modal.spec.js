import { describe, it, expect, afterEach } from 'vitest';
import { userEvent, page } from 'vitest/browser';
import './modal.js';
import '../toast/toast.js';

describe('dile-modal', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderModal(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-modal');
    await el.updateComplete;
    return el;
  }

  const dialogOf = (el) => el.shadowRoot.querySelector('dialog');

  it('renders closed by default with slotted content', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    expect(el.opened).toBe(false);
    expect(el.textContent.trim()).toBe('Modal content');
    expect(dialogOf(el).open).toBe(false);
  });

  it('opens a native modal dialog via open()', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    expect(el.opened).toBe(true);
    expect(dialogOf(el).open).toBe(true);
    expect(dialogOf(el).matches(':modal')).toBe(true);
  });

  it('closes and dispatches dile-modal-closed via close()', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    let closed = false;
    el.addEventListener('dile-modal-closed', () => { closed = true; });

    el.close();
    await el.updateComplete;

    expect(el.opened).toBe(false);
    expect(dialogOf(el).open).toBe(false);
    expect(closed).toBe(true);
  });

  it('opens a modal that has the opened attribute from the start', async () => {
    const el = await renderModal('<dile-modal opened>Modal content</dile-modal>');
    await el.updateComplete;
    expect(dialogOf(el).matches(':modal')).toBe(true);
  });

  it('opens and closes through the opened attribute', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    let closed = false;
    el.addEventListener('dile-modal-closed', () => { closed = true; });

    el.setAttribute('opened', '');
    await el.updateComplete;
    expect(el.opened).toBe(true);
    expect(dialogOf(el).open).toBe(true);

    el.removeAttribute('opened');
    await el.updateComplete;
    expect(el.opened).toBe(false);
    expect(dialogOf(el).open).toBe(false);
    expect(closed).toBe(true);
  });

  it('reflects the opened property to the attribute', async () => {
    const el = await renderModal('<dile-modal opened>Modal content</dile-modal>');
    el.close();
    await el.updateComplete;
    expect(el.hasAttribute('opened')).toBe(false);

    el.setAttribute('opened', '');
    await el.updateComplete;
    expect(el.opened).toBe(true);
  });

  it('closes on a click on the background, dispatching dile-modal-background-closed', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    let backgroundClosed = false;
    el.addEventListener('dile-modal-background-closed', () => { backgroundClosed = true; });

    el.shadowRoot.querySelector('.content').click();
    expect(el.opened).toBe(true);

    dialogOf(el).click();
    expect(el.opened).toBe(false);
    expect(backgroundClosed).toBe(true);
  });

  it('does not close a blocking modal on a click on the background', async () => {
    const el = await renderModal('<dile-modal blocking>Modal content</dile-modal>');
    el.open();
    dialogOf(el).click();
    expect(el.opened).toBe(true);
  });

  it('closes a blocking modal when Esc is pressed', async () => {
    const el = await renderModal('<dile-modal blocking>Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    await userEvent.keyboard('{Escape}');
    await el.updateComplete;

    expect(el.opened).toBe(false);
  });

  it('closes only the topmost modal when Esc is pressed', async () => {
    document.body.innerHTML = '<dile-modal id="first">First</dile-modal><dile-modal id="second">Second</dile-modal>';
    const first = document.getElementById('first');
    const second = document.getElementById('second');
    await first.updateComplete;
    await second.updateComplete;
    first.open();
    second.open();

    await userEvent.keyboard('{Escape}');
    expect(second.opened).toBe(false);
    expect(first.opened).toBe(true);

    await userEvent.keyboard('{Escape}');
    expect(first.opened).toBe(false);
  });

  it('closes with an Escape keydown inside the modal, without the native close request', async () => {
    const el = await renderModal('<dile-modal><input id="field"></dile-modal>');
    el.open();
    const field = document.getElementById('field');
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
    expect(el.opened).toBe(false);
  });

  it('stays opened when the content handles Escape with preventDefault()', async () => {
    const el = await renderModal('<dile-modal><input id="field"></dile-modal>');
    el.open();
    const field = document.getElementById('field');
    field.addEventListener('keydown', (e) => e.preventDefault());
    field.focus();

    await userEvent.keyboard('{Escape}');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(el.opened).toBe(true);
  });

  it('closes only the inner modal when a modal is nested inside another one', async () => {
    document.body.innerHTML = '<dile-modal id="outer">Outer<dile-modal id="inner"><input id="field"></dile-modal></dile-modal>';
    const outer = document.getElementById('outer');
    const inner = document.getElementById('inner');
    await outer.updateComplete;
    await inner.updateComplete;
    outer.open();
    inner.open();
    document.getElementById('field').focus();

    await userEvent.keyboard('{Escape}');
    expect(inner.opened).toBe(false);
    expect(outer.opened).toBe(true);
  });

  it('dispatches a cancelable dile-modal-close-request on every request of the user to close', async () => {
    const el = await renderModal('<dile-modal showcloseicon>Modal content</dile-modal>');
    const requests = [];
    const backgroundClosed = [];
    const keepOpened = (e) => {
      requests.push(e.detail);
      e.preventDefault();
    };
    el.addEventListener('dile-modal-close-request', keepOpened);
    el.addEventListener('dile-modal-background-closed', (e) => backgroundClosed.push(e));
    el.open();
    await el.updateComplete;
    const dialog = el.shadowRoot.querySelector('dialog');

    await userEvent.keyboard('{Escape}');
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    dialog.click();
    el.shadowRoot.querySelector('.closebutton').click();

    expect(requests).toEqual([el, el, el, el]);
    expect(backgroundClosed).toHaveLength(0);
    expect(el.opened).toBe(true);
    expect(dialog.open).toBe(true);

    el.removeEventListener('dile-modal-close-request', keepOpened);
    await userEvent.keyboard('{Escape}');
    expect(el.opened).toBe(false);
  });

  it('does not dispatch dile-modal-close-request when closed by code', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    let requests = 0;
    el.addEventListener('dile-modal-close-request', (e) => {
      requests++;
      e.preventDefault();
    });
    el.open();
    el.close();
    expect(el.opened).toBe(false);
    el.opened = true;
    el.opened = false;
    expect(el.opened).toBe(false);
    expect(requests).toBe(0);
  });

  it('stays opened when the file picker of a file input of the content is cancelled', async () => {
    const el = await renderModal('<dile-modal><input id="field" type="file"></dile-modal>');
    el.open();
    document.getElementById('field').dispatchEvent(new Event('cancel', { bubbles: true }));
    expect(el.opened).toBe(true);
  });

  it('syncs the opened property when the browser closes the dialog', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    let closed = false;
    el.addEventListener('dile-modal-closed', () => { closed = true; });

    dialogOf(el).close();
    await expect.poll(() => el.opened).toBe(false);
    expect(closed).toBe(true);
  });

  it('makes the rest of the page inert while opened', async () => {
    document.body.innerHTML = '<button id="outside">Outside</button><dile-modal>Modal content</dile-modal>';
    const outside = document.getElementById('outside');
    const el = document.querySelector('dile-modal');
    await el.updateComplete;

    el.open();
    outside.focus();
    expect(document.activeElement).not.toBe(outside);

    el.close();
    outside.focus();
    expect(document.activeElement).toBe(outside);
  });

  it('exposes the dialog with its accessible name', async () => {
    const el = await renderModal('<dile-modal label="Settings">Modal content</dile-modal>');
    const dialog = dialogOf(el);

    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog.getAttribute('aria-label')).toBe('Settings');
  });

  it('renders the close icon as an accessible button', async () => {
    const el = await renderModal('<dile-modal showCloseIcon closeLabel="Cerrar">Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    const button = el.shadowRoot.querySelector('button.closebutton');
    expect(button.getAttribute('aria-label')).toBe('Cerrar');

    button.click();
    expect(el.opened).toBe(false);
  });

  it('renders the close button as a round part with the plain close icon', async () => {
    const el = await renderModal('<dile-modal showCloseIcon>Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    const button = el.shadowRoot.querySelector('[part="close-button"]');
    expect(button).not.toBeNull();
    const styles = getComputedStyle(button);
    expect(styles.width).toBe('32px');
    expect(styles.height).toBe('32px');
    expect(styles.borderRadius).toBe('50%');
    expect(button.querySelector('dile-icon').icon).toBe('material.clear');
  });

  it('applies the close button size custom property', async () => {
    const el = await renderModal('<dile-modal showCloseIcon style="--dile-modal-close-button-size: 40px">Modal content</dile-modal>');
    el.open();
    await el.updateComplete;
    expect(getComputedStyle(el.shadowRoot.querySelector('.closebutton')).width).toBe('40px');
  });

  it('leaves the content without transform once opened, so inner fixed overlays are placed right', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    const content = el.shadowRoot.querySelector('.content');
    await expect.poll(() => getComputedStyle(content).transform).toBe('none');
  });

  it('uses a soft default shadow and accepts a whole box-shadow override', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    const content = el.shadowRoot.querySelector('.content');
    expect(getComputedStyle(content).boxShadow).toBe('rgba(0, 0, 0, 0.35) 0px 10px 30px 0px');

    el.style.setProperty('--dile-modal-content-box-shadow', 'none');
    expect(getComputedStyle(content).boxShadow).toBe('none');
  });

  it('applies the backdrop filter custom property to the background layer', async () => {
    const el = await renderModal('<dile-modal style="--dile-modal-backdrop-filter: blur(4px)">Modal content</dile-modal>');
    el.open();
    expect(getComputedStyle(dialogOf(el)).backdropFilter).toBe('blur(4px)');
  });

  it('moves the focus into the modal and restores it on close', async () => {
    document.body.innerHTML = '<button id="opener">Open</button><dile-modal showCloseIcon>Modal content</dile-modal>';
    const opener = document.getElementById('opener');
    const el = document.querySelector('dile-modal');
    await el.updateComplete;

    opener.focus();
    el.open();
    await el.updateComplete;
    expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.querySelector('.content'));

    el.close();
    expect(document.activeElement).toBe(opener);
  });

  it('keeps the focus on slotted content with autofocus', async () => {
    const el = await renderModal('<dile-modal><input id="field" autofocus></dile-modal>');
    el.open();
    await el.updateComplete;
    expect(document.activeElement).toBe(document.getElementById('field'));
  });

  it('keeps the focus on content focused by the user when opening', async () => {
    const el = await renderModal('<dile-modal><input id="field"></dile-modal>');
    const field = document.getElementById('field');

    el.open();
    await el.updateComplete;
    field.focus();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(document.activeElement).toBe(field);
  });

  it('dispatches dile-modal-opened when opened', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    let opened = false;
    el.addEventListener('dile-modal-opened', () => { opened = true; });

    el.open();
    expect(opened).toBe(true);
  });

  it('becomes opaque after opening', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    await el.updateComplete;

    await expect.poll(() => getComputedStyle(dialogOf(el)).opacity).toBe('1');
  });

  it('is hidden right away when the animation duration is 0s', async () => {
    const el = await renderModal('<dile-modal style="--dile-modal-animation-duration: 0s">Modal content</dile-modal>');
    el.open();
    el.close();
    expect(getComputedStyle(dialogOf(el)).display).toBe('none');
  });

  it('locks the page scroll while any modal is opened', async () => {
    document.body.innerHTML = '<dile-modal id="first">First</dile-modal><dile-modal id="second">Second</dile-modal>';
    const first = document.getElementById('first');
    const second = document.getElementById('second');
    await second.updateComplete;
    const root = document.documentElement;

    first.open();
    second.open();
    expect(root.style.overflow).toBe('hidden');

    second.close();
    expect(root.style.overflow).toBe('hidden');

    first.close();
    expect(root.style.overflow).toBe('');
  });

  it('unlocks the page scroll and closes the dialog when an opened modal is removed from the document', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    expect(document.documentElement.style.overflow).toBe('hidden');

    el.remove();
    expect(document.documentElement.style.overflow).toBe('');
    expect(dialogOf(el).open).toBe(false);
    expect(el.opened).toBe(true);
  });

  it('opens the dialog again when an opened modal is connected again', async () => {
    const el = await renderModal('<dile-modal>Modal content</dile-modal>');
    el.open();
    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(dialogOf(el).matches(':modal')).toBe(true);
    expect(el.opened).toBe(true);
  });

  it('raises the toasts opened before the modal over it', async () => {
    document.body.innerHTML = '<dile-toast duration="10000"></dile-toast><dile-modal>Modal content</dile-modal>';
    const toast = document.querySelector('dile-toast');
    const el = document.querySelector('dile-modal');
    await el.updateComplete;
    toast.open('Saved');
    await toast.updateComplete;
    expect(toast.matches(':popover-open')).toBe(true);

    // The top layer is ordered by opening time: the toast is shown again after the dialog.
    const toggles = [];
    toast.addEventListener('beforetoggle', (e) => toggles.push(e.newState));
    el.open();

    expect(toggles).toEqual(['closed', 'open']);
    expect(toast.matches(':popover-open')).toBe(true);
  });

  describe('title and footer slots', () => {
    const partOf = (el, name) => el.shadowRoot.querySelector(`[part="${name}"]`);

    it('does not show the header and the footer when their slots are empty', async () => {
      const el = await renderModal('<dile-modal>Modal content</dile-modal>');
      el.open();
      await el.updateComplete;
      expect(getComputedStyle(partOf(el, 'header')).display).toBe('none');
      expect(getComputedStyle(partOf(el, 'footer')).display).toBe('none');
    });

    it('shows the title and footer slots around the body', async () => {
      const el = await renderModal(`
        <dile-modal>
          <h2 slot="title">My title</h2>
          Modal content
          <button slot="footer">Save</button>
        </dile-modal>`);
      el.open();
      await el.updateComplete;
      const header = partOf(el, 'header');
      const footer = partOf(el, 'footer');
      expect(header.hidden).toBe(false);
      expect(footer.hidden).toBe(false);
      expect(header.querySelector('slot').assignedElements()[0].textContent).toBe('My title');
      expect(getComputedStyle(document.querySelector('h2')).marginTop).toBe('0px');
      const body = partOf(el, 'body').getBoundingClientRect();
      expect(header.getBoundingClientRect().bottom).toBeLessThanOrEqual(body.top);
      expect(footer.getBoundingClientRect().top).toBeGreaterThanOrEqual(body.bottom);
    });

    it('shows the header when the title is added later', async () => {
      const el = await renderModal('<dile-modal>Modal content</dile-modal>');
      const title = document.createElement('h2');
      title.slot = 'title';
      title.textContent = 'Later';
      el.appendChild(title);
      await new Promise((resolve) => setTimeout(resolve));
      await el.updateComplete;
      expect(partOf(el, 'header').hidden).toBe(false);
    });

    it('keeps the header and the footer visible while the body scrolls', async () => {
      const el = await renderModal(`
        <dile-modal style="--dile-modal-animation-duration: 0s">
          <h2 slot="title">Title</h2>
          <div style="height: 3000px">Long</div>
          <button slot="footer">Save</button>
        </dile-modal>`);
      el.open();
      await el.updateComplete;
      const body = partOf(el, 'body');
      expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
      const content = el.shadowRoot.querySelector('.content').getBoundingClientRect();
      expect(content.bottom).toBeLessThanOrEqual(window.innerHeight);
      expect(partOf(el, 'footer').getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    });

    it('keeps the footer at the bottom of a side sheet', async () => {
      const el = await renderModal(`
        <dile-modal placement="end" style="--dile-modal-animation-duration: 0s">
          Short content
          <button slot="footer">Save</button>
        </dile-modal>`);
      el.open();
      await el.updateComplete;
      const content = el.shadowRoot.querySelector('.content').getBoundingClientRect();
      const footer = partOf(el, 'footer').getBoundingClientRect();
      expect(content.bottom - footer.bottom).toBeLessThan(30);
    });

    it('leaves room for the close button in the header', async () => {
      const el = await renderModal('<dile-modal showCloseIcon><h2 slot="title">Title</h2>Content</dile-modal>');
      el.open();
      await el.updateComplete;
      const header = partOf(el, 'header').getBoundingClientRect();
      const button = el.shadowRoot.querySelector('.closebutton').getBoundingClientRect();
      const title = document.querySelector('h2').getBoundingClientRect();
      expect(title.right).toBeLessThanOrEqual(button.left);
      expect(header.right).toBeGreaterThanOrEqual(button.right);
    });

    it('is named by the title when it has no label', async () => {
      const el = await renderModal('<dile-modal><h2 slot="title">My title</h2>Content</dile-modal>');
      el.open();
      await el.updateComplete;
      expect(dialogOf(el).getAttribute('aria-labelledby')).toBe('header');
      expect(dialogOf(el).hasAttribute('aria-label')).toBe(false);
      await expect.element(page.getByRole('dialog', { name: 'My title' })).toBeInTheDocument();

      el.label = 'Label wins';
      await el.updateComplete;
      expect(dialogOf(el).getAttribute('aria-label')).toBe('Label wins');
      expect(dialogOf(el).hasAttribute('aria-labelledby')).toBe(false);
    });
  });

  describe('side sheet placement', () => {
    const rectOf = (el) => el.shadowRoot.querySelector('.content').getBoundingClientRect();
    const sheetStyle = 'style="--dile-modal-animation-duration: 0s; --dile-modal-sheet-width: 300px"';

    it('defaults to the center placement and reflects it', async () => {
      const el = await renderModal('<dile-modal>Modal content</dile-modal>');
      expect(el.placement).toBe('center');
      expect(el.getAttribute('placement')).toBe('center');

      el.placement = 'end';
      await el.updateComplete;
      expect(el.getAttribute('placement')).toBe('end');
    });

    it('shows a full-height panel on the end edge with placement="end"', async () => {
      const el = await renderModal(`<dile-modal placement="end" ${sheetStyle}>Modal content</dile-modal>`);
      el.open();
      await el.updateComplete;
      const rect = rectOf(el);
      expect(rect.width).toBe(300);
      expect(rect.right).toBe(window.innerWidth);
      expect(rect.top).toBe(0);
      expect(rect.height).toBe(window.innerHeight);
    });

    it('shows the panel on the start edge with placement="start"', async () => {
      const el = await renderModal(`<dile-modal placement="start" ${sheetStyle}>Modal content</dile-modal>`);
      el.open();
      await el.updateComplete;
      const rect = rectOf(el);
      expect(rect.left).toBe(0);
      expect(rect.height).toBe(window.innerHeight);
    });

    it('swaps the edges in right-to-left pages', async () => {
      const el = await renderModal(`<dile-modal dir="rtl" placement="end" ${sheetStyle}>Modal content</dile-modal>`);
      el.open();
      await el.updateComplete;
      expect(rectOf(el).left).toBe(0);
    });

    it('slides in from its edge', async () => {
      const el = await renderModal('<dile-modal placement="end" style="--dile-modal-animation-duration: 10s">Modal content</dile-modal>');
      el.open();
      await el.updateComplete;
      const content = el.shadowRoot.querySelector('.content');
      const transition = content.getAnimations().find((a) => a.transitionProperty === 'transform');
      expect(transition.effect.getKeyframes()[0].transform).toBe('translateX(100%)');
    });

    it('places the close button on the end edge, also in right-to-left pages', async () => {
      const el = await renderModal(`<dile-modal dir="rtl" placement="end" showCloseIcon ${sheetStyle}>Modal content</dile-modal>`);
      el.open();
      await el.updateComplete;
      const content = rectOf(el);
      const button = el.shadowRoot.querySelector('.closebutton').getBoundingClientRect();
      expect(button.left - content.left).toBe(8);
    });

    it('scrolls long content inside the panel', async () => {
      const el = await renderModal(`<dile-modal placement="end" ${sheetStyle}><div style="height: 3000px">Long</div></dile-modal>`);
      el.open();
      await el.updateComplete;
      const article = el.shadowRoot.querySelector('article');
      expect(rectOf(el).height).toBe(window.innerHeight);
      expect(article.scrollHeight).toBeGreaterThan(article.clientHeight);
    });

    it('keeps the modal behaviour: events, background click, blocking and Escape', async () => {
      const el = await renderModal('<dile-modal placement="end">Modal content</dile-modal>');
      const events = [];
      el.addEventListener('dile-modal-opened', () => events.push('opened'));
      el.addEventListener('dile-modal-closed', () => events.push('closed'));
      el.addEventListener('dile-modal-background-closed', () => events.push('background-closed'));

      el.open();
      await el.updateComplete;
      expect(dialogOf(el).matches(':modal')).toBe(true);
      dialogOf(el).click();
      expect(el.opened).toBe(false);
      expect(events).toEqual(['opened', 'closed', 'background-closed']);

      el.blocking = true;
      el.open();
      await el.updateComplete;
      dialogOf(el).click();
      expect(el.opened).toBe(true);
      await userEvent.keyboard('{Escape}');
      expect(el.opened).toBe(false);
    });

    it('closes with the close icon and restores the focus', async () => {
      document.body.innerHTML = '<button id="opener">Open</button><dile-modal placement="end" showCloseIcon>Modal content</dile-modal>';
      const opener = document.getElementById('opener');
      const el = document.querySelector('dile-modal');
      await el.updateComplete;

      opener.focus();
      el.open();
      await el.updateComplete;
      el.shadowRoot.querySelector('.closebutton').click();
      expect(el.opened).toBe(false);
      expect(document.activeElement).toBe(opener);
    });

    it('stacks a centred modal over a side sheet', async () => {
      document.body.innerHTML = '<dile-modal id="sheet" placement="end">Sheet</dile-modal><dile-modal id="confirm">Confirm</dile-modal>';
      const sheet = document.getElementById('sheet');
      const confirm = document.getElementById('confirm');
      await confirm.updateComplete;
      const root = document.documentElement;

      sheet.open();
      confirm.open();
      await userEvent.keyboard('{Escape}');
      expect(confirm.opened).toBe(false);
      expect(sheet.opened).toBe(true);
      expect(root.style.overflow).toBe('hidden');

      await userEvent.keyboard('{Escape}');
      expect(sheet.opened).toBe(false);
      expect(root.style.overflow).toBe('');
    });
  });

  describe('room for the focus rings', () => {
    // Space between the content and the edges where the article cuts it (its padding box).
    async function roomOf(attributes, slots = '') {
      const el = await renderModal(`<dile-modal ${attributes}>${slots}<div id="box" style="height: 40px">Content</div></dile-modal>`);
      el.open();
      await el.updateComplete;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await el.updateComplete;
      const article = el.shadowRoot.querySelector('article');
      const clip = article.getBoundingClientRect();
      const box = document.getElementById('box').getBoundingClientRect();
      const content = el.shadowRoot.querySelector('.content').getBoundingClientRect();
      return { article, clip, box, content };
    }

    it('leaves room at every side without moving the content', async () => {
      const { article, clip, box, content } = await roomOf('style="--dile-modal-content-padding: 20px"');
      expect(box.left - clip.left).toBeCloseTo(6);
      expect(box.top - clip.top).toBeCloseTo(6);
      expect(clip.bottom - box.bottom).toBeCloseTo(6);
      expect(clip.right - box.right).toBeCloseTo(20);
      expect(box.left - content.left).toBeCloseTo(20);
      expect(box.top - content.top).toBeCloseTo(20);
      expect(content.bottom - box.bottom).toBeCloseTo(20);
      expect(article.scrollHeight).toBe(article.clientHeight);
    });

    it('keeps the separation of the close icon', async () => {
      const { box, content } = await roomOf('showCloseIcon style="--dile-modal-content-padding: 20px"');
      expect(box.top - content.top).toBeCloseTo(30);
      expect(content.bottom - box.bottom).toBeCloseTo(20);
    });

    it('keeps the size set with --dile-modal-height', async () => {
      const { content } = await roomOf('showCloseIcon style="--dile-modal-content-padding: 20px; --dile-modal-height: 200px"');
      expect(content.height).toBeCloseTo(240);
    });

    it.each(['0', '0px'])('stays inside the box with a padding of %s', async (padding) => {
      const { clip, box, content } = await roomOf(`style="--dile-modal-content-padding: ${padding}; --dile-modal-height: 200px"`);
      expect(clip.left).toBeCloseTo(content.left);
      expect(clip.top).toBeCloseTo(content.top);
      expect(box.left).toBeCloseTo(content.left);
      expect(content.height).toBeCloseTo(200);
    });

    it('does not go over the header and the footer without separation', async () => {
      const { article, clip } = await roomOf(
        'style="--dile-modal-header-separation: 0px; --dile-modal-footer-separation: 0px"',
        '<h2 slot="title">Title</h2><button slot="footer">Ok</button>'
      );
      const root = article.getRootNode();
      expect(clip.top).toBeGreaterThanOrEqual(root.querySelector('header').getBoundingClientRect().bottom - 0.1);
      expect(clip.bottom).toBeLessThanOrEqual(root.querySelector('footer').getBoundingClientRect().top + 0.1);
    });
  });
});
