// Shows only the icons of the tabs (`iconOnly` in dile-tab) while their labels don't fit in one row.
//
// The space is measured by the browser: the labels are shown for a moment, letting the row wrap, and they
// don't fit if it wraps. It all happens before the next paint, so it isn't visible.
//
// The ancestors are observed too: in a container that shrinks to its content, the size of
// the collapsed tabs doesn't change when there is room again.
export class CollapseLabelsController {
  constructor(host) {
    this.host = host;
    this.active = false;
    this.widths = new WeakMap();
    this.update = this.update.bind(this);
    host.addController(this);
  }

  hostUpdated() {
    // Updated while disconnected: hostConnected() starts it, with the ancestors it will have
    if (this.host.isConnected) {
      this._toggle(this.host.collapseLabels);
    }
  }

  hostConnected() {
    if (this.host.hasUpdated) {
      this._toggle(this.host.collapseLabels);
    }
  }

  hostDisconnected() {
    this._stop();
  }

  // Observes the current tabs and measures again. To call when the slotted tabs change.
  refresh() {
    if (!this.active) {
      return;
    }
    const tabs = this.host.getItems();
    this.tabs.filter((tab) => !tabs.includes(tab)).forEach((tab) => {
      this.resizeObserver.unobserve(tab);
      tab.removeAttribute('icon-only');
    });
    this.tabs = tabs;
    tabs.forEach((tab) => this.resizeObserver.observe(tab));
    this.update();
  }

  update() {
    // Without a box (display: none) there is nothing to measure: it is done when it is shown
    if (!this.active || !this.tabs.length || !this.host.getClientRects().length) {
      return;
    }
    this._setIconOnly(false);
    const { flexWrap } = this.host.style;
    this.host.style.flexWrap = 'wrap';
    const firstBottom = this.tabs[0].getBoundingClientRect().bottom;
    const hostWidth = this.host.getBoundingClientRect().width;
    const fits = this.tabs.every((tab, index) => {
      const { top, width } = tab.getBoundingClientRect();
      return (index === 0 || top < firstBottom) && width <= hostWidth + 1;
    });
    this.host.style.flexWrap = flexWrap;
    this._setIconOnly(!fits);
  }

  _toggle(active) {
    if (active && !this.active) {
      this._start();
    } else if (!active && this.active) {
      this._stop();
      this._setIconOnly(false);
    }
  }

  _start() {
    this.active = true;
    this.tabs = [];
    this.resizeObserver = new ResizeObserver((entries) => this._onResize(entries));
    for (let element = this.host; element; element = this._parentOf(element)) {
      this.resizeObserver.observe(element);
    }
    // A collapsed label doesn't change the size of its tab when its text changes or its font is loaded
    this.mutationObserver = new MutationObserver(this.update);
    this.mutationObserver.observe(this.host, { subtree: true, childList: true, characterData: true });
    document.fonts?.addEventListener('loadingdone', this.update);
    this.refresh();
  }

  _stop() {
    this.active = false;
    this.resizeObserver?.disconnect();
    this.mutationObserver?.disconnect();
    document.fonts?.removeEventListener('loadingdone', this.update);
  }

  // Only the width matters: the height of the ancestors changes with any content of the page
  _onResize(entries) {
    let changed = false;
    entries.forEach(({ target, contentRect }) => {
      if (this.widths.get(target) !== contentRect.width) {
        this.widths.set(target, contentRect.width);
        changed = true;
      }
    });
    if (changed) {
      this.update();
    }
  }

  // The attribute, and not the property, because its styles have to apply right now to measure
  _setIconOnly(iconOnly) {
    this.tabs.forEach((tab) => tab.toggleAttribute('icon-only', iconOnly));
  }

  _parentOf(element) {
    return element.assignedSlot ?? element.parentElement ?? element.getRootNode().host;
  }
}
