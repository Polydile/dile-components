import { LitElement, html } from 'lit';
import '@dile/iconlib/lucide-icons/zoom-in.js';
import '@dile/iconlib/lucide-icons/zoom-out.js';
import '@dile/iconlib/lucide-icons/download.js';
import '@dile/iconlib/lucide-icons/maximize.js';
import '@dile/iconlib/lucide-icons/minimize.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { translations as defaultTranslations } from './i18n/en.js';

/**
 * Base class of the viewers of `@dile/viewer` (`dile-pdf-viewer`, `dile-image-viewer`, `dile-text-viewer`).
 * It is not a custom element: extend it to create a viewer with the same interface.
 *
 * It renders the toolbar (with zoom, full screen and download buttons) and the canvas area, and implements:
 * the load of `src` (dropping the results of old loads when `src` changes while loading), zoom keeping the point
 * at the center of the visible area in place, moving the content by dragging it with the mouse, contextual
 * keyboard shortcuts (active while the component has focus or the mouse is over it), full screen, download
 * and a live region that announces the load and the zoom changes.
 *
 * A viewer sets `static eventPrefix` (its events are `<eventPrefix>-opened`, `<eventPrefix>-error`...) and
 * implements `_loadSource(src)`, `_applyLoaded(result)`, `_isLoaded()`, `renderViewerContent()` and `_contentElement`.
 * The other `_` methods are hooks with a default implementation.
 */
export class DileViewerBase extends DileI18nMixin(LitElement) {

  /** Prefix of the names of the events of the viewer. */
  static eventPrefix = 'dile-viewer';

  static get properties() {
    return {
      /** URL of the file. Same origin or served with CORS. Changing it loads the new file. */
      src: { type: String },
      /** File name used when the user downloads the file. When empty, the name is taken from `src`. */
      filename: { type: String },
      /** Zoom level. The zoom buttons change it in steps, between a minimum and a maximum that depend on the viewer. */
      scale: { type: Number },
      /** Whether the file is being loaded. Set by the component (read only in practice). */
      loading: { type: Boolean },
      /** Error message shown when the file fails to load, empty otherwise. Set by the component (read only in practice). */
      errorMessage: { type: String },
      /** Interface language: `"en"` or `"es"`. */
      language: { type: String },
      /** Does not render the download button of the toolbar, for apps that have their own. The `download()` method still works. Attribute `hide-download`. */
      hideDownload: { type: Boolean, attribute: 'hide-download' },
      /** Does not render the full screen button of the toolbar (it is not rendered either when the browser does not allow full screen). Attribute `hide-fullscreen`. */
      hideFullscreen: { type: Boolean, attribute: 'hide-fullscreen' },
      /** Disables moving the visible part of the content by dragging it with the mouse when it does not fit in the canvas area. Attribute `disable-pan`. */
      disablePan: { type: Boolean, attribute: 'disable-pan' },
      /** Whether the content overflows the canvas area and can be dragged. */
      _pannable: { state: true },
      /** Whether the user is dragging the content. */
      _panning: { state: true },
      /** Whether the component is in full screen. */
      _fullscreen: { state: true },
    };
  }

  constructor() {
    super();
    this.src = '';
    this.filename = '';
    this.scale = 1;
    this.loading = true;
    this.errorMessage = '';
    this.hideDownload = false;
    this.hideFullscreen = false;
    this.disablePan = false;
    this._pannable = false;
    this._panning = false;
    this._fullscreen = false;
    /**
     * Pointer and scroll position where the current drag started.
     * @private
     */
    this._panStart = null;
    /**
     * Point of the content (fractions of its width and height) to keep centered after the next render.
     * @private
     */
    this._zoomAnchor = null;
    /**
     * Calls `_onResize()` when the size of the canvas area changes.
     * @private
     */
    this._resizeObserver = null;
    /**
     * Whether the component has focus or the mouse is over it, so the keyboard shortcuts apply.
     * @private
     */
    this.isComponentFocused = false;
    /**
     * Visually hidden live region, appended to `document.body`, that announces load and zoom changes.
     * @private
     */
    this.announcer = null;
    /** @private */
    this.keyHandler = (e) => this.handleKeyPress(e);
    /** @private */
    this._fullscreenHandler = () => this._onFullscreenChange();

    this.addEventListener('mouseenter', () => { this.isComponentFocused = true; });
    this.addEventListener('mouseleave', () => { this.isComponentFocused = false; });
    this.addEventListener('focusin', () => { this.isComponentFocused = true; });
    this.addEventListener('focusout', () => { this.isComponentFocused = false; });
  }

  /** Minimum value of `scale`. */
  get minScale() { return 0.5; }
  /** Maximum value of `scale`. */
  get maxScale() { return 3; }
  /** Step of the zoom buttons. */
  get scaleStep() { return 0.2; }

  connectedCallback() {
    super.connectedCallback();
    this._createAnnouncer();
    document.addEventListener('keydown', this.keyHandler);
    document.addEventListener('fullscreenchange', this._fullscreenHandler);
    const canvasWrapper = this._wrapper;
    if (this._resizeObserver && canvasWrapper) {
      this._resizeObserver.observe(canvasWrapper);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    document.removeEventListener('keydown', this.keyHandler);
    document.removeEventListener('fullscreenchange', this._fullscreenHandler);
    if (this.announcer && this.announcer.parentNode) {
      this.announcer.parentNode.removeChild(this.announcer);
    }
    this.announcer = null;
  }

  firstUpdated() {
    this.loadDocument();
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._onResize());
      this._resizeObserver.observe(this._wrapper);
    }
  }

  willUpdate(changedProperties) {
    // The translations are imported asynchronously: a load can fail before they arrive,
    // and the language can change later. Keep the error message in the current language.
    if (changedProperties.has('translations') && this._loadFailed) {
      this.errorMessage = this._getErrorMessage();
    }
    if (this._isZoomChange(changedProperties)) {
      this._zoomAnchor = this._zoomAnchor || this._getViewCenter();
    }
  }

  updated(changedProperties) {
    // The first load is done in `firstUpdated()`; later changes of `src` load the new file once.
    if (changedProperties.has('src') && this.src !== this._loadedSrc) {
      this._onSrcChanged(changedProperties);
      this.loadDocument();
      return;
    }
    if (this._isLoaded() && this._needsRenderView(changedProperties)) {
      this._renderView();
    }
    if (changedProperties.has('disablePan') || changedProperties.has('loading') || changedProperties.has('errorMessage')) {
      this._updatePannable();
    }
  }

  /**
   * Loads the file at `src` and renders it. Called on the first render and when `src` changes;
   * call it to reload the same `src`.
   * @returns {Promise<void>}
   */
  async loadDocument() {
    /**
     * The `src` of the last load started, so a change of `src` does not load it twice.
     * @private
     */
    this._loadedSrc = this.src;
    if (!this.src) {
      return;
    }
    const src = this.src;
    this.loading = true;
    this.errorMessage = '';
    /**
     * Whether the last load failed, to translate `errorMessage` again when the translations change.
     * @private
     */
    this._loadFailed = false;
    try {
      const result = await this._loadSource(src);
      // A newer load started while this one was in progress: drop this result.
      if (src !== this._loadedSrc) {
        return;
      }
      this._applyLoaded(result);
      this.loading = false;
      await this._renderView();
      this.announce(this._loadedAnnouncement());
      this._dispatch('opened', this._openedDetail());
    } catch (error) {
      if (src !== this._loadedSrc) {
        return;
      }
      console.error(`${this.localName}: error loading`, src, error);
      this.loading = false;
      this._loadFailed = true;
      this.errorMessage = this._getErrorMessage();
      this.announce(this.errorMessage);
      this._dispatch('error', { error });
    }
  }

  /**
   * `_errorText()`, or the generic English message while the translations are not loaded.
   * @private
   */
  _getErrorMessage() {
    return this._errorText() || defaultTranslations.error_loading_file;
  }

  /**
   * Text announced to assistive technologies through the live region of the component.
   * @param {string} text
   */
  announce(text) {
    if (this.announcer && text) {
      this.announcer.textContent = text;
    }
  }

  /** Increases `scale` by one step, up to the maximum. */
  zoomIn() {
    this._setScale(this.scale + this.scaleStep);
  }

  /** Decreases `scale` by one step, down to the minimum. */
  zoomOut() {
    this._setScale(this.scale - this.scaleStep);
  }

  /** @private */
  _setScale(scale) {
    this.scale = Math.min(this.maxScale, Math.max(this.minScale, +scale.toFixed(2)));
    this.announce(this.getZoomText());
  }

  /**
   * Text of the zoom level ("Zoom level: 120%"), in the current language.
   * @returns {string}
   */
  getZoomText() {
    return (this.translations.zoom_level || '').replace('{zoom}', Math.round(this.scale * 100));
  }

  /**
   * Enters full screen with the component, or leaves it when it is already in full screen.
   * @returns {Promise<void>}
   */
  async toggleFullscreen() {
    try {
      if (document.fullscreenElement === this) {
        await document.exitFullscreen();
      } else {
        await this.requestFullscreen();
      }
    } catch (error) {
      console.warn(`${this.localName}: full screen not available`, error);
    }
  }

  /** @private */
  _onFullscreenChange() {
    const fullscreen = document.fullscreenElement === this;
    if (fullscreen !== this._fullscreen) {
      this._fullscreen = fullscreen;
      this._dispatch('fullscreen-changed', { fullscreen });
    }
  }

  /**
   * Downloads the loaded file with the name in `filename` (or the name in `src`). Dispatches
   * `<prefix>-download-requested` before and `<prefix>-downloaded` after.
   * @returns {Promise<void>}
   */
  async download() {
    this._dispatch('download-requested');
    const blob = await this._getDownloadBlob();
    const url = blob ? URL.createObjectURL(blob) : this.src;
    const link = document.createElement('a');
    link.href = url;
    link.download = this._getDownloadName();
    link.click();
    if (blob) {
      URL.revokeObjectURL(url);
    }
    this._dispatch('downloaded');
  }

  /** @private */
  _getDownloadName() {
    if (this.filename) {
      return this.filename;
    }
    const name = (this.src || '').split(/[?#]/)[0].split('/').pop();
    return name && !this.src.startsWith('data:') && !this.src.startsWith('blob:') ? decodeURIComponent(name) : 'download';
  }

  /**
   * Dispatches a bubbling and composed event named `<eventPrefix>-<name>`.
   * @protected
   */
  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(`${this.constructor.eventPrefix}-${name}`, {
      bubbles: true,
      composed: true,
      detail,
    }));
  }

  /**
   * Handles the keyboard shortcuts (listener on `document`).
   * @private
   */
  handleKeyPress(e) {
    if (!this.isComponentFocused || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    const realTarget = path[0] || e.target;

    // Never intercept typing inside form fields
    const isFormField = path.some((node) => {
      const tag = node && node.tagName ? node.tagName.toLowerCase() : '';
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    });
    if (isFormField) {
      return;
    }

    const isSpace = e.key === ' ' || e.key === 'Spacebar';
    // Space while a toolbar button of this component is focused: let the button's own activation handle it.
    if (isSpace && realTarget && realTarget.tagName === 'BUTTON' && this.shadowRoot && this.shadowRoot.contains(realTarget)) {
      return;
    }

    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      this.zoomIn();
      return;
    }
    if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      this.zoomOut();
      return;
    }
    if ((e.key === 'f' || e.key === 'F') && this._canFullscreen()) {
      e.preventDefault();
      this.toggleFullscreen();
      return;
    }
    if (this._handleKey(e, isSpace)) {
      e.preventDefault();
    }
  }

  /**
   * Keyboard shortcuts of the viewer. Returns `true` when the key was handled.
   * @protected
   * @param {KeyboardEvent} e
   * @param {boolean} isSpace
   * @returns {boolean}
   */
  _handleKey(e, isSpace) {
    return false;
  }

  /**
   * Scrolls the canvas area, when the content overflows it. Returns `true` if it can scroll.
   * @protected
   */
  _scrollWrapper(dx, dy) {
    const wrapper = this._wrapper;
    this._updatePannable();
    if (!wrapper || !this._pannable) {
      return false;
    }
    wrapper.scrollLeft += dx;
    wrapper.scrollTop += dy;
    return true;
  }

  /** @private */
  _canFullscreen() {
    return !this.hideFullscreen && typeof document !== 'undefined' && !!document.fullscreenEnabled;
  }

  /** @private */
  _createAnnouncer() {
    if (this.announcer) {
      return;
    }
    this.announcer = document.createElement('div');
    this.announcer.setAttribute('role', 'status');
    this.announcer.setAttribute('aria-live', 'polite');
    this.announcer.setAttribute('aria-atomic', 'true');
    Object.assign(this.announcer.style, {
      position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden',
    });
    document.body.appendChild(this.announcer);
  }

  // ----- Hooks for the viewers -----

  /**
   * Loads the file at `src`. Resolves with whatever `_applyLoaded()` needs and rejects when it fails.
   * @protected
   * @param {string} src
   * @returns {Promise<any>}
   */
  async _loadSource(src) {
    throw new Error('_loadSource() not implemented');
  }

  /**
   * Stores the result of `_loadSource()` in the component.
   * @protected
   */
  _applyLoaded(result) {}

  /**
   * Whether a file is loaded.
   * @protected
   * @returns {boolean}
   */
  _isLoaded() {
    return false;
  }

  /**
   * Called when `src` changes, before loading the new file.
   * @protected
   */
  _onSrcChanged(changedProperties) {}

  /**
   * Whether the changes are a zoom whose center has to stay in place.
   * @protected
   */
  _isZoomChange(changedProperties) {
    return changedProperties.has('scale') && changedProperties.get('scale') !== undefined;
  }

  /**
   * Whether the changes need `_renderView()`.
   * @protected
   */
  _needsRenderView(changedProperties) {
    return changedProperties.has('scale');
  }

  /**
   * Updates the view after a load or a change that needs it (zoom...). Called after the render of the component.
   * The default implementation waits for the render, restores the zoom center and updates whether the content can be dragged.
   * @protected
   * @returns {Promise<void>}
   */
  async _renderView() {
    await this.updateComplete;
    this._applyZoomAnchor();
    this._updatePannable();
  }

  /**
   * Called when the size of the canvas area changes.
   * @protected
   */
  _onResize() {
    this._updatePannable();
  }

  /**
   * Content to download, or `null` to download `src` directly.
   * @protected
   * @returns {Promise<Blob|null>}
   */
  async _getDownloadBlob() {
    return null;
  }

  /** @protected */
  _openedDetail() {
    return undefined;
  }

  /** @protected */
  _loadedAnnouncement() {
    return '';
  }

  /** @protected */
  _loadingText() {
    return this.translations.loading_file || '';
  }

  /** @protected */
  _errorText() {
    return this.translations.error_loading_file || '';
  }

  /** @protected */
  _viewerLabel() {
    return '';
  }

  /** Keyboard shortcuts of the viewer, for the description of the toolbar. @protected */
  _keyboardShortcutsText() {
    return '';
  }

  /**
   * Element that holds the content in the canvas area, used to keep the zoom center in place.
   * @protected
   * @returns {HTMLElement|null}
   */
  get _contentElement() {
    return null;
  }

  /** @private */
  get _wrapper() {
    return this.shadowRoot?.querySelector('.Canvas-wrapper') || null;
  }

  // ----- Zoom anchor and pan -----

  /**
   * Scrolls to keep the zoom center in place, if there is a pending one.
   * @protected
   */
  _applyZoomAnchor() {
    if (this._zoomAnchor) {
      this._scrollToViewCenter(this._zoomAnchor);
      this._zoomAnchor = null;
    }
  }

  /**
   * Point of the content at the center of the visible area, as fractions (0 to 1) of the content size.
   * @private
   * @returns {{ x: number, y: number } | null}
   */
  _getViewCenter() {
    const wrapper = this._wrapper;
    const content = this._contentElement;
    if (!wrapper || !content || content.hidden) {
      return null;
    }
    const contentRect = content.getBoundingClientRect();
    if (!contentRect.width || !contentRect.height) {
      return null;
    }
    const center = this._getWrapperCenter(wrapper);
    const clamp = (value) => Math.min(1, Math.max(0, value));
    return {
      x: clamp((center.x - contentRect.left) / contentRect.width),
      y: clamp((center.y - contentRect.top) / contentRect.height),
    };
  }

  /**
   * Scrolls the canvas area so the given point of the content is at the center of the visible area.
   * @private
   * @param {{ x: number, y: number }} point Fractions (0 to 1) of the content size.
   */
  _scrollToViewCenter(point) {
    const wrapper = this._wrapper;
    const content = this._contentElement;
    if (!wrapper || !content) {
      return;
    }
    const contentRect = content.getBoundingClientRect();
    const center = this._getWrapperCenter(wrapper);
    wrapper.scrollLeft += contentRect.left + point.x * contentRect.width - center.x;
    wrapper.scrollTop += contentRect.top + point.y * contentRect.height - center.y;
  }

  /**
   * Center of the visible area of the canvas wrapper, in viewport coordinates.
   * @private
   */
  _getWrapperCenter(wrapper) {
    const rect = wrapper.getBoundingClientRect();
    return {
      x: rect.left + wrapper.clientLeft + wrapper.clientWidth / 2,
      y: rect.top + wrapper.clientTop + wrapper.clientHeight / 2,
    };
  }

  /**
   * Updates whether the content overflows the canvas area and can be dragged.
   * @private
   */
  _updatePannable() {
    const wrapper = this._wrapper;
    this._pannable = !!wrapper && !this.disablePan && !this.loading && !this.errorMessage
      && (wrapper.scrollWidth > wrapper.clientWidth || wrapper.scrollHeight > wrapper.clientHeight);
  }

  /** @private */
  _onPanStart(e) {
    const wrapper = e.currentTarget;
    if (this.disablePan || e.pointerType !== 'mouse' || e.button !== 0) {
      return;
    }
    this._updatePannable();
    if (!this._pannable) {
      return;
    }
    // Leave the clicks on the scrollbars to the browser.
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left - wrapper.clientLeft;
    const y = e.clientY - rect.top - wrapper.clientTop;
    if (x >= wrapper.clientWidth || y >= wrapper.clientHeight) {
      return;
    }
    e.preventDefault();
    wrapper.focus({ preventScroll: true });
    this._panStart = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      scrollLeft: wrapper.scrollLeft,
      scrollTop: wrapper.scrollTop,
    };
    this._panning = true;
    if (wrapper.setPointerCapture) {
      try {
        wrapper.setPointerCapture(e.pointerId);
      } catch (_) {
        // The pointer is not active (synthetic events): the drag works without capture.
      }
    }
  }

  /** @private */
  _onPanMove(e) {
    if (!this._panStart || e.pointerId !== this._panStart.pointerId) {
      return;
    }
    const wrapper = e.currentTarget;
    wrapper.scrollLeft = this._panStart.scrollLeft - (e.clientX - this._panStart.x);
    wrapper.scrollTop = this._panStart.scrollTop - (e.clientY - this._panStart.y);
  }

  /** @private */
  _onPanEnd(e) {
    if (!this._panStart || e.pointerId !== this._panStart.pointerId) {
      return;
    }
    this._panStart = null;
    this._panning = false;
  }

  /** @private */
  _onScroll() {
    this._dispatch('scrolled');
  }

  // ----- Render -----

  render() {
    const t = this.translations;
    const shortcuts = [this._keyboardShortcutsText(), t.shortcuts_zoom, t.shortcuts_note].filter(Boolean).join(' ');
    return html`
      <div role="region" aria-label="${this._viewerLabel()}" aria-description="${shortcuts}" class="Toolbar">
        ${this.renderToolbarStart()}
        <div class="Toolbar-spacer"></div>
        <button @click="${this.zoomOut}" ?disabled=${this.scale <= this.minScale} aria-label="${t.zoom_out}">
          <dile-lucide-icon-zoom-out></dile-lucide-icon-zoom-out>
        </button>
        <button @click="${this.zoomIn}" ?disabled=${this.scale >= this.maxScale} aria-label="${t.zoom_in}">
          <dile-lucide-icon-zoom-in></dile-lucide-icon-zoom-in>
        </button>
        ${this.renderToolbarEnd()}
        ${this._canFullscreen() ? html`
          <button @click="${this.toggleFullscreen}" aria-pressed="${this._fullscreen ? 'true' : 'false'}" aria-label="${t.full_screen}">
            ${this._fullscreen
              ? html`<dile-lucide-icon-minimize></dile-lucide-icon-minimize>`
              : html`<dile-lucide-icon-maximize></dile-lucide-icon-maximize>`}
          </button>
        ` : ''}
        ${this.hideDownload ? '' : html`
          <button @click="${this.download}" aria-label="${t.download}">
            <dile-lucide-icon-download></dile-lucide-icon-download>
          </button>
        `}
      </div>
      <div
        class="Canvas-wrapper ${this._pannable ? 'is-pannable' : ''} ${this._panning ? 'is-panning' : ''} ${this.loading || this.errorMessage ? 'has-notice' : ''}"
        tabindex="0"
        @pointerdown=${this._onPanStart}
        @pointermove=${this._onPanMove}
        @pointerup=${this._onPanEnd}
        @pointercancel=${this._onPanEnd}
        @lostpointercapture=${this._onPanEnd}
        @scroll=${this._onScroll}
      >
        ${this.loading ? html`<p class="Notice" role="status" aria-live="polite" aria-atomic="true">${this._loadingText()}</p>` : ''}
        ${this.errorMessage ? html`<p class="Notice Notice--error" role="status" aria-live="polite" aria-atomic="true">${this.errorMessage}</p>` : ''}
        ${this.renderViewerContent()}
      </div>
    `;
  }

  /**
   * Toolbar content before the spacer (page navigation, rotation...).
   * @protected
   */
  renderToolbarStart() {
    return '';
  }

  /**
   * Toolbar buttons after the zoom buttons.
   * @protected
   */
  renderToolbarEnd() {
    return '';
  }

  /**
   * Content of the canvas area. Hide it while `loading` or with `errorMessage`.
   * @protected
   */
  renderViewerContent() {
    return '';
  }
}
